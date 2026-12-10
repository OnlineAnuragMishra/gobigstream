# StreamBox

StreamBox is a video discovery prototype for finding thoughtful videos across platforms in one place. The long-term goal is to use AI to connect people with related videos without requiring them to sign into YouTube, Facebook, or other source platforms.

## Current prototype

The home page demonstrates the product direction with sample content:

- Browse a mixed discovery feed and filter by topic.
- Search video titles, creators, platforms, and categories.
- Open a video detail panel with related recommendations.
- Explore a responsive StreamBox interface on desktop and mobile.

The displayed videos and recommendation match scores are demo data. Source playback, live platform search, user accounts, and AI recommendations are not connected yet. The watch panel makes this boundary visible; platform integrations will need to follow each service's current API and embedding rules.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Next steps

1. Replace sample videos with a server-side catalog and search.
2. Add a first platform integration using its official API and supported embeds.
3. Build a shared metadata format and related-video ranking.
4. Add optional StreamBox accounts for saved videos and personalized preferences.
5. Measure recommendation quality and expand platform support.

## Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS 4
