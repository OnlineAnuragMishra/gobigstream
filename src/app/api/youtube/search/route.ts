import { NextRequest, NextResponse } from "next/server";

const YOUTUBE_API = "https://www.googleapis.com/youtube/v3/search";

export async function GET(request: NextRequest) {
  if (request.cookies.get("streambox-youtube-consent")?.value !== "accepted") {
    return NextResponse.json({ error: "Accept the YouTube terms and privacy notice before searching." }, { status: 403 });
  }
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "YOUTUBE_API_KEY is not configured on the StreamBox server." },
      { status: 503 },
    );
  }

  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query) {
    return NextResponse.json({ error: "Enter a search term." }, { status: 400 });
  }
  if (query.length > 160) {
    return NextResponse.json({ error: "Search terms must be 160 characters or fewer." }, { status: 400 });
  }

  const url = new URL(YOUTUBE_API);
  url.search = new URLSearchParams({
    part: "snippet",
    type: "video",
    videoEmbeddable: "true",
    safeSearch: "moderate",
    regionCode: "IN",
    maxResults: "12",
    q: query,
    key: apiKey,
  }).toString();

  try {
    const response = await fetch(url, { next: { revalidate: 300 } });
    if (!response.ok) {
      return NextResponse.json(
        { error: "YouTube search could not complete. Check the API key and YouTube Data API quota." },
        { status: response.status === 403 ? 503 : 502 },
      );
    }

    const data = await response.json();
    const requestedIds = [...new Set((data.items ?? []).map((item: { id?: { videoId?: string } }) => item.id?.videoId).filter(Boolean))] as string[];
    const ids = requestedIds.join(",");
    if (!ids) return NextResponse.json({ items: [] }, { headers: { "Cache-Control": "private, max-age=60" } });

    const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    detailsUrl.search = new URLSearchParams({
      part: "snippet,statistics,contentDetails,status",
      id: ids,
      key: apiKey,
    }).toString();
    const detailsResponse = await fetch(detailsUrl, { next: { revalidate: 300 } });
    if (!detailsResponse.ok) {
      return NextResponse.json({ error: "YouTube video details could not be loaded." }, { status: 502 });
    }
    const details = await detailsResponse.json();
    const detailsById = new Map<string, Record<string, any>>((details.items ?? []).map((item: Record<string, any>) => [item.id, item]));
    const items = requestedIds
      .map((id) => detailsById.get(id))
      .filter((item): item is Record<string, any> => Boolean(item?.snippet?.title && item.snippet?.channelTitle && item.status?.embeddable !== false))
      .map((item) => {
        const duration = item.contentDetails?.duration?.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/);
        return {
          id: item.id,
          title: item.snippet.title,
          channelTitle: item.snippet.channelTitle,
          description: item.snippet.description ?? "",
          publishedAt: item.snippet.publishedAt ?? "",
          categoryId: item.snippet.categoryId ?? "",
          liveBroadcastContent: item.snippet.liveBroadcastContent ?? "none",
          viewCount: item.statistics?.viewCount ?? "",
          durationSeconds: duration ? Number(duration[1] ?? 0) * 3600 + Number(duration[2] ?? 0) * 60 + Number(duration[3] ?? 0) : null,
          madeForKids: item.status?.madeForKids === true,
          thumbnail:
            item.snippet.thumbnails?.maxres?.url ??
            item.snippet.thumbnails?.high?.url ??
            item.snippet.thumbnails?.medium?.url ??
            item.snippet.thumbnails?.default?.url ??
            "",
        };
      });

    return NextResponse.json({ items }, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch {
    return NextResponse.json({ error: "YouTube search is temporarily unavailable." }, { status: 502 });
  }
}
