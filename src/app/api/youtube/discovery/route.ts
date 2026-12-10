import { NextRequest, NextResponse } from "next/server";

export const revalidate = 1800;

const LIVE_SEARCH_REVALIDATE = 3600;
const SHORTS_SEARCH_REVALIDATE = 21600;
const TOPIC_SEARCH_REVALIDATE = 43200;

type YoutubeItem = {
  id: string;
  title: string;
  channelTitle: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: string;
  durationSeconds: number | null;
  categoryId: string;
  liveBroadcastContent: string;
  madeForKids: boolean;
  embeddable: boolean;
};

const API = "https://www.googleapis.com/youtube/v3";
const API_KEY = () => process.env.YOUTUBE_API_KEY;

async function youtubeJson(path: string, params: Record<string, string>, revalidateSeconds = 1800) {
  const key = API_KEY();
  if (!key) throw new Error("YouTube API key is not configured.");
  const url = new URL(`${API}/${path}`);
  url.search = new URLSearchParams({ ...params, key }).toString();
  const response = await fetch(url, { next: { revalidate: revalidateSeconds } });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const apiError = payload?.error;
    const providerMessage = typeof apiError?.message === "string" ? apiError.message : "";
    const invalidKey = /API key.*(?:not valid|invalid)|invalid API key/i.test(providerMessage);
    const detailReason = Array.isArray(apiError?.details)
      ? apiError.details.find((detail: { reason?: unknown }) => typeof detail?.reason === "string")?.reason
      : undefined;
    const reason = invalidKey ? "API_KEY_INVALID" : detailReason ?? apiError?.errors?.[0]?.reason;
    const safeReason = typeof reason === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(reason) ? reason : "unknown";
    const safeMessage = providerMessage
      .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[redacted]")
      .replace(/key\s*=\s*[^&\s]+/gi, "key=[redacted]")
      .replace(/https?:\/\/\S+/gi, "[URL]")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);
    throw new Error(`HTTP ${response.status} ${safeReason}${safeMessage ? ` — ${safeMessage}` : ""}`);
  }
  return payload;
}

function durationInSeconds(value?: string) {
  if (!value) return null;
  const parts = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/);
  if (!parts) return null;
  return Number(parts[1] ?? 0) * 3600 + Number(parts[2] ?? 0) * 60 + Number(parts[3] ?? 0);
}

function toVideo(item: Record<string, any>): YoutubeItem | null {
  const id = typeof item.id === "string" ? item.id : item.id?.videoId;
  const snippet = item.snippet;
  if (!id || !snippet?.title || !snippet?.channelTitle) return null;
  const thumbnails = snippet.thumbnails ?? {};
  const durationSeconds = durationInSeconds(item.contentDetails?.duration);
  return {
    id,
    title: snippet.title,
    channelTitle: snippet.channelTitle,
    description: snippet.description ?? "",
    thumbnail: thumbnails.maxres?.url ?? thumbnails.high?.url ?? thumbnails.medium?.url ?? thumbnails.default?.url ?? "",
    publishedAt: snippet.publishedAt ?? "",
    viewCount: item.statistics?.viewCount ?? "",
    durationSeconds,
    categoryId: snippet.categoryId ?? "",
    liveBroadcastContent: snippet.liveBroadcastContent ?? "none",
    madeForKids: item.status?.madeForKids === true,
    embeddable: item.status?.embeddable !== false,
  };
}

async function searchFeed(query: string, extra: Record<string, string> = {}, revalidateSeconds = 1800) {
  const search = await youtubeJson("search", {
    part: "snippet",
    type: "video",
    videoEmbeddable: "true",
    safeSearch: "moderate",
    regionCode: "IN",
    maxResults: "12",
    ...(query ? { q: query } : {}),
    ...extra,
  }, revalidateSeconds);
  const requestedIds = [...new Set((search.items ?? []).map((item: any) => item.id?.videoId).filter(Boolean))] as string[];
  const ids = requestedIds.join(",");
  if (!ids) return [] as YoutubeItem[];
  const details = await youtubeJson("videos", {
    part: "snippet,statistics,contentDetails,status",
    id: ids,
    maxResults: "50",
  }, revalidateSeconds);
  const byId = new Map<string, YoutubeItem>();
  for (const item of details.items ?? []) {
    const video = toVideo(item);
    if (video) byId.set(video.id, video);
  }
  return requestedIds.map((id) => byId.get(id)).filter((item): item is YoutubeItem => Boolean(item?.embeddable));
}

async function popularFeed() {
  const data = await youtubeJson("videos", {
    part: "snippet,statistics,contentDetails,status",
    chart: "mostPopular",
    regionCode: "IN",
    maxResults: "20",
  });
  return (data.items ?? []).map(toVideo).filter((item: YoutubeItem | null): item is YoutubeItem => Boolean(item?.embeddable));
}

function describeFeedFailure(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (/quotaExceeded|dailyLimitExceeded|rateLimitExceeded/i.test(message)) return "YouTube API daily quota reached";
  if (/accessNotConfigured/i.test(message)) return "YouTube Data API v3 is not enabled for this project";
  if (/API_KEY_INVALID|keyInvalid|API_KEY_HTTP_REFERRER_BLOCKED|API_KEY_IP_ADDRESS_BLOCKED|referer|ipAddressBlocked/i.test(message)) {
    return "API key is invalid or blocked by its restrictions";
  }
  const status = message.match(/HTTP (\d{3})/)?.[1];
  const detail = message.split(" — ").slice(1).join(" — ");
  return status ? `YouTube API returned HTTP ${status}${detail ? `: ${detail}` : ""}` : "YouTube API request failed";
}

async function safely<T>(label: string, load: () => Promise<T>, errors: string[]) {
  try {
    return await load();
  } catch (error) {
    const reason = describeFeedFailure(error);
    console.warn(`[StreamBox] ${label}: ${reason}`);
    errors.push(`${label} — ${reason}`);
    return [] as unknown as T;
  }
}

export async function GET(request: NextRequest) {
  if (request.cookies.get("streambox-youtube-consent")?.value !== "accepted") {
    return NextResponse.json({ error: "Accept the YouTube terms and privacy notice to load these feeds." }, { status: 403 });
  }
  if (!API_KEY()) {
    return NextResponse.json({ error: "YOUTUBE_API_KEY is not configured on the StreamBox server." }, { status: 503 });
  }

  const errors: string[] = [];
  const publishedAfter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  publishedAfter.setUTCHours(Math.floor(publishedAfter.getUTCHours() / 6) * 6, 0, 0, 0);
  const [popular, live, shorts, gaming, music, travel, science] = await Promise.all([
    safely("Trending videos", popularFeed, errors),
    safely("Live broadcasts", () => searchFeed("", { eventType: "live", order: "viewCount" }, LIVE_SEARCH_REVALIDATE), errors),
    safely("Shorts", () => searchFeed("#shorts", {
      videoDuration: "short",
      order: "viewCount",
      publishedAfter: publishedAfter.toISOString(),
    }, SHORTS_SEARCH_REVALIDATE), errors),
    safely("Gaming", () => searchFeed("gaming", { order: "viewCount" }, TOPIC_SEARCH_REVALIDATE), errors),
    safely("Music", () => searchFeed("music", { order: "viewCount" }, TOPIC_SEARCH_REVALIDATE), errors),
    safely("Travel", () => searchFeed("travel documentary", { order: "viewCount" }, TOPIC_SEARCH_REVALIDATE), errors),
    safely("Science", () => searchFeed("science documentary", { order: "viewCount" }, TOPIC_SEARCH_REVALIDATE), errors),
  ]);

  const shortIds = new Set<string>();
  const shortCandidates = (shorts as YoutubeItem[]).filter((video) => {
    if (video.durationSeconds === null || video.durationSeconds > 180 || shortIds.has(video.id)) return false;
    shortIds.add(video.id);
    return true;
  });
  const liveVideos = (live as YoutubeItem[]).filter((video) => video.liveBroadcastContent === "live");
  const explore = [
    { title: "Gaming to explore", items: gaming as YoutubeItem[] },
    { title: "Music to explore", items: music as YoutubeItem[] },
    { title: "Travel stories", items: travel as YoutubeItem[] },
    { title: "Science & ideas", items: science as YoutubeItem[] },
  ];

  return NextResponse.json(
    {
      featured: (popular as YoutubeItem[])[0] ?? (liveVideos[0] ?? shortCandidates[0] ?? null),
      live: liveVideos,
      trending: popular as YoutubeItem[],
      shorts: shortCandidates,
      explore,
      warnings: errors,
      shortsNotice: "Sorted by view count from the last 30 days. YouTube’s public Data API does not mark videos as Shorts, so this #shorts search may include some regular videos.",
    },
    { headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=900" } },
  );
}
