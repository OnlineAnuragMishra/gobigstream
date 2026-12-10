# StreamBox

StreamBox is a video discovery prototype for finding videos across platforms in one place. The homepage now uses YouTube API content for its featured video, live broadcasts, popular videos, recent #shorts results, and four topic feeds. Search and playback use YouTube's official Data API and embedded player.

## YouTube API setup

1. In Google Cloud, create a project, enable **YouTube Data API v3**, and create an API key restricted to that API.
2. Copy `.env.example` to `.env.local` and set `YOUTUBE_API_KEY` to the key. Keep this key on the server; do not put it in browser code or commit it.
3. Start or restart StreamBox. The homepage feeds and search load after accepting the YouTube terms and privacy notice on the home page.

The app uses `search.list` and `videos.list` for video metadata, embeddability, and Made for Kids status. Video playback stays in YouTube's embedded player; StreamBox does not download or rehost YouTube videos. The public API does not label Shorts directly, so that row uses recent popular `#shorts` search results under three minutes; it may contain some regular videos. API quota applies, and `search.list` uses substantially more quota than `videos.list`. Homepage feeds are cached for 30 minutes.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Current limits

- Homepage feed and search results are real YouTube metadata once an API key is configured and the visitor accepts the notice.
- The four Explore rows are topic searches, not personalized recommendations.
- StreamBox accounts, user uploads, live broadcasting, and AI recommendations are not implemented yet.

## Stack

- Next.js 15
- React 19
- TypeScript
