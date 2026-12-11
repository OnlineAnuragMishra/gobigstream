import { NextRequest, NextResponse } from "next/server";

const YOUTUBE_API = "https://www.googleapis.com/youtube/v3/videos";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> },
) {
  if (request.cookies.get("streambox-youtube-consent")?.value !== "accepted") {
    return NextResponse.json({ error: "Accept the YouTube terms and privacy notice before loading this video." }, { status: 403 });
  }
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "YOUTUBE_API_KEY is not configured on the StreamBox server." },
      { status: 503 },
    );
  }

  const { videoId } = await params;
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return NextResponse.json({ error: "That YouTube video ID is invalid." }, { status: 400 });
  }

  const url = new URL(YOUTUBE_API);
  url.search = new URLSearchParams({
    part: "id,status",
    id: videoId,
    key: apiKey,
  }).toString();

  try {
    const response = await fetch(url, { next: { revalidate: 300 } });
    if (!response.ok) {
      return NextResponse.json(
        { error: "StreamBox couldn’t verify this video’s playback status." },
        { status: response.status === 403 ? 503 : 502 },
      );
    }

    const data = await response.json();
    const video = data.items?.[0];
    if (!video) {
      return NextResponse.json({ error: "This YouTube video is no longer available." }, { status: 404 });
    }

    return NextResponse.json(
      {
        embeddable: video.status?.embeddable !== false,
        madeForKids: video.status?.madeForKids === true,
      },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  } catch {
    return NextResponse.json({ error: "StreamBox couldn’t verify this video’s playback status." }, { status: 502 });
  }
}
