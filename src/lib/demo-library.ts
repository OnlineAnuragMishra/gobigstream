import type { Feed, YoutubeVideo } from "../types/videos";

const samples: YoutubeVideo[] = [
  {
    id: "aqz-KE-bpKQ",
    title: "Big Buck Bunny 60fps 4K - Official Blender Foundation Short Film",
    channelTitle: "Blender",
    description: "An open animated short from the Blender Foundation, included here as clearly labeled preview content.",
    thumbnail: "https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg",
    publishedAt: "2014-11-10T00:00:00Z",
    viewCount: "",
    durationSeconds: 634,
    categoryId: "1",
    liveBroadcastContent: "none",
    embeddable: true,
    source: "demo",
  },
  {
    id: "yLep3xaVp5Y",
    title: "SINTEL - Blender Foundation - Short Animated Film",
    channelTitle: "Blender Foundation",
    description: "A sample animated film from Blender Foundation.",
    thumbnail: "https://i.ytimg.com/vi/yLep3xaVp5Y/hqdefault.jpg",
    publishedAt: "",
    viewCount: "",
    durationSeconds: null,
    categoryId: "1",
    liveBroadcastContent: "none",
    embeddable: true,
    source: "demo",
  },
  {
    id: "R6MlUcmOul8",
    title: "Tears of Steel - Blender VFX Open Movie",
    channelTitle: "Blender Foundation",
    description: "A science-fiction sample from the Blender Foundation open movie collection.",
    thumbnail: "https://i.ytimg.com/vi/R6MlUcmOul8/hqdefault.jpg",
    publishedAt: "",
    viewCount: "",
    durationSeconds: null,
    categoryId: "1",
    liveBroadcastContent: "none",
    embeddable: true,
    source: "demo",
  },
  {
    id: "XItFEBeo5aM",
    title: "Spring - Blender Studio Open Movie",
    channelTitle: "Blender Studio",
    description: "A short open film from Blender Studio, used as sample preview content.",
    thumbnail: "https://i.ytimg.com/vi/XItFEBeo5aM/hqdefault.jpg",
    publishedAt: "",
    viewCount: "",
    durationSeconds: null,
    categoryId: "1",
    liveBroadcastContent: "none",
    embeddable: true,
    source: "demo",
  },
];

export const DEMO_VIDEOS = samples;

export const DEMO_FEED: Feed = {
  featured: samples[0],
  live: [],
  trending: samples,
  shorts: [samples[3], samples[0]],
  explore: [
    { title: "Animation to explore", items: [samples[0], samples[1], samples[3]] },
    { title: "Science fiction stories", items: [samples[2], samples[1]] },
    { title: "Short films", items: [samples[3], samples[0]] },
    { title: "Open movie collection", items: samples },
  ],
  warnings: [],
  shortsNotice: "Sample films are shown for the UI preview; this is not a live trending feed.",
};

export function searchDemoVideos(query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return [];
  return samples.filter((video) => `${video.title} ${video.channelTitle} ${video.description}`.toLocaleLowerCase().includes(normalized));
}
