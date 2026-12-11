export type YoutubeVideo = {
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
  madeForKids?: boolean;
  embeddable?: boolean;
  source?: "youtube" | "demo";
};

export type ExploreRow = { title: string; items: YoutubeVideo[] };

export type Feed = {
  featured: YoutubeVideo | null;
  live: YoutubeVideo[];
  trending: YoutubeVideo[];
  shorts: YoutubeVideo[];
  explore: ExploreRow[];
  warnings: string[];
  shortsNotice: string;
};
