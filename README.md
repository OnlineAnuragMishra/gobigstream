# StreamBox

StreamBox is a video discovery prototype for finding videos across platforms in one place. This preview includes sample StreamBox feed cards and real YouTube search/playback through YouTube's official Data API and embedded player.

## YouTube search setup

1. In Google Cloud, create a project, enable **YouTube Data API v3**, and create an API key restricted to that API.
2. Copy `.env.example` to `.env.local` and set `YOUTUBE_API_KEY` to the key. Keep this key on the server; do not put it in browser code or commit it.
3. Start or restart StreamBox. Search works after accepting the YouTube terms and privacy notice on the home page.

The app uses `search.list` for matching videos and `videos.list` to check whether a result can be embedded and whether it is marked Made for Kids. Video playback stays in YouTube's embedded player; StreamBox does not download or rehost YouTube videos. API quota applies, and search requests use a substantial share of the default daily quota, so increase quota through Google's approved process if needed.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Current limits

- Stream and clip rows are illustrative sample content.
- Search results are real YouTube metadata once an API key is configured.
- StreamBox accounts, user uploads, live broadcasting, and AI recommendations are not implemented yet.

## Stack

- Next.js 15
- React 19
- TypeScript
