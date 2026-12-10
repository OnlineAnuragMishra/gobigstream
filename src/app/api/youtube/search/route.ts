import { NextRequest, NextResponse } from "next/server";

const YOUTUBE_API = "https://www.googleapis.com/youtube/v3/search";

export async function GET(request: NextRequest) {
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
    const items = (data.items ?? [])
      .filter((item: { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string; thumbnails?: Record<string, { url?: string }> } }) =>
        item.id?.videoId && item.snippet?.title && item.snippet?.channelTitle,
      )
      .map((item: { id: { videoId: string }; snippet: { title: string; channelTitle: string; description?: string; publishedAt?: string; thumbnails?: Record<string, { url?: string }> } }) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
        description: item.snippet.description ?? "",
        publishedAt: item.snippet.publishedAt ?? "",
        thumbnail:
          item.snippet.thumbnails?.high?.url ??
          item.snippet.thumbnails?.medium?.url ??
          item.snippet.thumbnails?.default?.url ??
          "",
      }));

    return NextResponse.json({ items }, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch {
    return NextResponse.json({ error: "YouTube search is temporarily unavailable." }, { status: 502 });
  }
}
