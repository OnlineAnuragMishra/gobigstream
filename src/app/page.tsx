"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Video = {
  id: number;
  title: string;
  creator: string;
  category: string;
  duration: string;
  viewers: string;
  color: string;
  art: string;
  tags: string[];
};

type YoutubeVideo = {
  id: string;
  title: string;
  channelTitle: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  madeForKids?: boolean;
};

const streams: Video[] = [
  { id: 1, title: "Midnight Drift — Tokyo After Dark", creator: "NeonRacer", category: "Retro Gaming", duration: "LIVE", viewers: "24.8K", color: "thumb-cyan", art: "🏎️", tags: ["racing", "synthwave"] },
  { id: 2, title: "Building worlds in real time", creator: "pixelgarden", category: "Creative", duration: "LIVE", viewers: "18.2K", color: "thumb-pink", art: "🌆", tags: ["design", "gaming"] },
  { id: 3, title: "The long way through the canyon", creator: "WanderWest", category: "Adventure", duration: "LIVE", viewers: "12.6K", color: "thumb-sand", art: "🏜️", tags: ["travel", "outdoors"] },
  { id: 4, title: "Deep space, no fast travel", creator: "OrbitArcade", category: "Games", duration: "LIVE", viewers: "9.4K", color: "thumb-blue", art: "🚀", tags: ["space", "gaming"] },
  { id: 5, title: "Late night at the arcade", creator: "cassettekid", category: "Retro Box", duration: "LIVE", viewers: "8.1K", color: "thumb-violet", art: "🕹️", tags: ["retro", "gaming"] },
  { id: 6, title: "A city built from light", creator: "softsignal", category: "Synthwave", duration: "LIVE", viewers: "6.7K", color: "thumb-teal", art: "🌃", tags: ["music", "design"] },
];

const clips: Video[] = [
  { id: 7, title: "One last run", creator: "NeonRacer", category: "Clip", duration: "0:42", viewers: "1.2M", color: "thumb-cyan", art: "🏁", tags: ["racing", "gaming"] },
  { id: 8, title: "The perfect combo", creator: "MikaPlays", category: "Clip", duration: "0:28", viewers: "842K", color: "thumb-pink", art: "⚡", tags: ["gaming", "highlight"] },
  { id: 9, title: "Found the hidden level", creator: "pixelgarden", category: "Clip", duration: "0:54", viewers: "716K", color: "thumb-violet", art: "🗝️", tags: ["gaming", "retro"] },
  { id: 10, title: "That was way too close", creator: "WanderWest", category: "Clip", duration: "0:36", viewers: "509K", color: "thumb-sand", art: "😅", tags: ["adventure", "travel"] },
  { id: 11, title: "Synths at sunrise", creator: "softsignal", category: "Clip", duration: "0:49", viewers: "388K", color: "thumb-teal", art: "🎹", tags: ["music", "synthwave"] },
];

const recommendationRows = [
  { title: "Because you like retro gaming", items: [
    { id: 20, title: "A cabinet full of memories", creator: "The Pixel Archive", category: "Retro Gaming", duration: "18:20", viewers: "94K", color: "thumb-violet", art: "🕹️", tags: ["retro", "gaming"] },
    { id: 21, title: "The soundtrack that changed games", creator: "Loop Theory", category: "Music", duration: "12:06", viewers: "182K", color: "thumb-pink", art: "🎧", tags: ["retro", "music"] },
    { id: 22, title: "Inside a neon arcade in Osaka", creator: "Night Walks", category: "Travel", duration: "24:12", viewers: "1.1M", color: "thumb-cyan", art: "🎮", tags: ["retro", "travel"] },
    { id: 23, title: "Speedrunning, explained slowly", creator: "Play Curious", category: "Games", duration: "09:44", viewers: "63K", color: "thumb-blue", art: "⏱️", tags: ["gaming", "learning"] },
  ] },
  { title: "Quick watches for a short break", items: [
    { id: 24, title: "A tiny home with a big view", creator: "Small Spaces", category: "Design", duration: "06:18", viewers: "308K", color: "thumb-teal", art: "🏡", tags: ["design", "home"] },
    { id: 25, title: "One brush, five skies", creator: "Theo Makes", category: "Art", duration: "04:52", viewers: "52K", color: "thumb-pink", art: "🎨", tags: ["art", "creative"] },
    { id: 26, title: "The quietest train in Japan", creator: "Elsewhere, Slowly", category: "Travel", duration: "08:31", viewers: "711K", color: "thumb-blue", art: "🚆", tags: ["travel", "calm"] },
    { id: 27, title: "Three easy ways to use ripe mangoes", creator: "Good Things Kitchen", category: "Food", duration: "08:32", viewers: "76K", color: "thumb-sand", art: "🥭", tags: ["mango", "food", "cooking"] },
  ] },
  { title: "Creative minds to follow", items: [
    { id: 28, title: "Making a typeface from a city", creator: "Form & Feeling", category: "Design", duration: "15:46", viewers: "122K", color: "thumb-violet", art: "✍️", tags: ["design", "creative"] },
    { id: 29, title: "Can music make a place feel real?", creator: "Room Tone", category: "Music", duration: "19:03", viewers: "201K", color: "thumb-cyan", art: "🎼", tags: ["music", "design"] },
    { id: 30, title: "Drawing the same tree for 30 days", creator: "Theo Makes", category: "Art", duration: "11:14", viewers: "88K", color: "thumb-teal", art: "🌳", tags: ["art", "creative"] },
    { id: 31, title: "A miniature world in a matchbox", creator: "Mira Builds", category: "Making", duration: "13:28", viewers: "450K", color: "thumb-pink", art: "✨", tags: ["craft", "creative"] },
  ] },
  { title: "Stories worth staying for", items: [
    { id: 32, title: "The ocean has a sound you have never heard", creator: "Blue Planet Lab", category: "Documentary", duration: "16:51", viewers: "723K", color: "thumb-teal", art: "🐋", tags: ["ocean", "science"] },
    { id: 33, title: "A Sunday in Kyoto, filmed on 35mm", creator: "Ari & Away", category: "Travel", duration: "09:14", viewers: "42K", color: "thumb-sand", art: "⛩️", tags: ["travel", "culture"] },
    { id: 34, title: "Why everything you know about sleep is changing", creator: "The Curious Mind", category: "Science", duration: "21:06", viewers: "1.2M", color: "thumb-blue", art: "🌙", tags: ["science", "learning"] },
    { id: 35, title: "I built a tiny cabin in the woods", creator: "Field Notes", category: "Documentary", duration: "18:22", viewers: "91K", color: "thumb-cyan", art: "🌲", tags: ["documentary", "outdoors"] },
  ] },
];

const videoOfDay = { title: "StreamBraddox: Breathline and freedom Sigon Fase Time", creator: "StreamBraddox", category: "RETRO GAMING · SYNTHWAVE LIVE · CHILL" };

function matchesQuery(video: Video, query: string) {
  return [video.title, video.creator, video.category, ...video.tags].join(" ").toLowerCase().includes(query.toLowerCase());
}

export default function Home() {
  const [draftQuery, setDraftQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [youtubeResults, setYoutubeResults] = useState<YoutubeVideo[]>([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState("");
  const [selectedYoutube, setSelectedYoutube] = useState<YoutubeVideo | null>(null);
  const [youtubeConsent, setYoutubeConsent] = useState(false);
  const [consentReady, setConsentReady] = useState(false);

  useEffect(() => {
    const accepted = window.localStorage.getItem("streambox-youtube-consent-v1") === "accepted";
    setYoutubeConsent(accepted);
    setConsentReady(true);
  }, []);

  const filteredRows = useMemo(() => recommendationRows.map((row) => ({ ...row, items: activeQuery ? row.items.filter((video) => matchesQuery(video, activeQuery)) : row.items })), [activeQuery]);
  const visibleStreams = activeQuery ? streams.filter((video) => matchesQuery(video, activeQuery)) : streams;
  const visibleClips = activeQuery ? clips.filter((video) => matchesQuery(video, activeQuery)) : clips;

  async function searchVideos(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = draftQuery.trim();
    setActiveQuery(query);
    setSelectedYoutube(null);
    setYoutubeResults([]);
    setYoutubeError("");
    if (!query) return;
    if (!youtubeConsent) {
      setYoutubeError("Please accept the YouTube search and privacy notice before searching.");
      return;
    }

    setYoutubeLoading(true);
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
      const payload = await response.json();
      if (!response.ok) {
        setYoutubeError(payload.error ?? "YouTube search is temporarily unavailable.");
        return;
      }
      setYoutubeResults(payload.items ?? []);
    } catch {
      setYoutubeError("Couldn’t reach YouTube search. Please try again.");
    } finally {
      setYoutubeLoading(false);
    }
  }

  async function playYoutubeVideo(video: YoutubeVideo) {
    setYoutubeError("");
    try {
      const response = await fetch(`/api/youtube/videos/${encodeURIComponent(video.id)}`);
      const payload = await response.json();
      if (!response.ok || payload.embeddable === false) {
        setYoutubeError(payload.error ?? "This video can’t be played in an embedded player.");
        return;
      }
      setSelectedYoutube({ ...video, madeForKids: payload.madeForKids === true });
      setIsPlaying(false);
      document.getElementById("daily-video")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setYoutubeError("Couldn’t confirm this video’s playback status. Please try another result.");
    }
  }

  function exploreLatest() {
    setDraftQuery("");
    setActiveQuery("");
    setYoutubeResults([]);
    setYoutubeError("");
    setSelectedYoutube(null);
  }

  function VideoCard({ video, portrait = false }: { video: Video; portrait?: boolean }) {
    return (
      <button className={portrait ? "clip-card" : "stream-tile"} key={video.id}>
        <span className={(portrait ? "clip-art " : "tile-art ") + video.color}>
          <i>{video.art}</i>
          <b>{portrait ? video.viewers + " views" : <><span /> {video.viewers} watching</>}</b>
          <em>{video.duration}</em>
        </span>
        <span className="tile-title"><b>{video.title}</b><small>{video.creator}</small></span>
      </button>
    );
  }

  return (
    <main className="streambox-page">
      <header className="topbar">
        <a className="brand" href="#" aria-label="StreamBox home">
          <Image className="brand-logo" src="/streambox-logo.webp" alt="StreamBox" width={140} height={126} priority />
        </a>
        <div className="top-actions">
          <span className="guest-label"><span className="guest-avatar">G</span> Guest</span>
          <button className="broadcast-button" onClick={() => window.alert("Broadcast tools are coming soon.")}><span className="broadcast-icon">◉</span> Broadcast</button>
          <button className="go-live" onClick={() => window.alert("Go Live setup is coming soon.")}><span />GO LIVE</button>
          <button className={notificationsOpen ? "icon-button selected" : "icon-button"} aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}>♧</button>
        </div>
        {notificationsOpen && <div className="notification-popover"><strong>You’re all caught up</strong><span>Live alerts from creators you follow will appear here.</span></div>}
      </header>

      <div className="main-content">
        <section className="search-section">
          <div className="search-copy"><span className="eyebrow">YOUR NEXT FAVORITE IS OUT THERE</span><h1>Find something worth watching.</h1></div>
          <form className="search-form" onSubmit={searchVideos}>
            <label className="search-box"><span>⌕</span><input aria-label="Search videos and topics" placeholder="Search videos, creators, streams, or topics..." value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} /><span className="search-shortcut">↵</span></label>
            <div className="search-actions"><button type="submit" className="search-button" disabled={!consentReady || !youtubeConsent}>Search videos &amp; topics <span>↗</span></button><button type="button" className="explore-button" onClick={exploreLatest}>Explore latest <span>↓</span></button></div>
            <label className="youtube-consent"><input type="checkbox" checked={youtubeConsent} disabled={!consentReady} onChange={(event) => { const accepted = event.target.checked; setYoutubeConsent(accepted); if (accepted) window.localStorage.setItem("streambox-youtube-consent-v1", "accepted"); else window.localStorage.removeItem("streambox-youtube-consent-v1"); }} /><span>I agree to the <a href="/terms" target="_blank" rel="noreferrer">StreamBox Terms</a> and <a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms of Service</a>. See the <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span></label>
          </form>
        </section>

        {activeQuery && <section className="youtube-results" aria-live="polite">
          <div className="section-title"><div><span className="eyebrow">YOUTUBE SEARCH</span><h2>Results for “{activeQuery}”</h2></div><span className="curated-label">YouTube videos</span></div>
          {youtubeLoading && <p className="youtube-message">Searching YouTube…</p>}
          {!youtubeLoading && youtubeError && <div className="youtube-message youtube-error">{youtubeError}{youtubeError.includes("YOUTUBE_API_KEY") && <span>Add a YouTube Data API key as <code>YOUTUBE_API_KEY</code> in the server environment, then restart StreamBox.</span>}</div>}
          {!youtubeLoading && !youtubeError && youtubeResults.length > 0 && <div className="youtube-result-grid">{youtubeResults.map((video) => <button className="youtube-result" key={video.id} onClick={() => playYoutubeVideo(video)}>
            <span className="youtube-thumbnail"><Image src={video.thumbnail} alt="" width={480} height={270} unoptimized /></span>
            <span className="youtube-result-copy"><strong>{video.title}</strong><small>{video.channelTitle}</small><span className="youtube-attribution">▶ YouTube</span></span>
          </button>)}</div>}
          {!youtubeLoading && !youtubeError && youtubeResults.length === 0 && <p className="youtube-message">No YouTube results for this search.</p>}
        </section>}

        <section className="daily-section" id="daily-video" aria-label="Video of the day">
          <div className="section-title"><div><span className="eyebrow">{selectedYoutube ? "PLAYING FROM YOUTUBE" : "TODAY’S PICK"}</span><h2>{selectedYoutube ? "Now Playing" : "Video of the Day"}</h2></div><span className="curated-label">{selectedYoutube ? "Original YouTube player" : "✦ Picked for you"}</span></div>
          <article className="featured-stream">
            {selectedYoutube ? <div className="youtube-player-wrap"><iframe className="youtube-player" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selectedYoutube.id)}?rel=0&playsinline=1`} title={selectedYoutube.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : <div className="hero-art">
              <div className="hero-window"><span>NEON DISTRICT · 01:42 AM</span><i>◈</i></div>
              <div className="hero-monitor"><div className="monitor-scene"><span className="city-sun" /><span className="city-lines" /><span className="racer">🏎️</span></div><div className="monitor-stand" /></div>
              <div className="hero-desk" /><div className="hero-person"><span>🎧</span><b /></div><div className="hero-speaker"><i /><i /><i /></div>
              <div className="daily-live-pill"><span /> FEATURED STREAM <i />54.2K watching</div>
              <button className="hero-play" aria-label={isPlaying ? "Pause featured stream" : "Play featured stream"} onClick={() => setIsPlaying(!isPlaying)}>{isPlaying ? "Ⅱ" : "▶"}</button>
              <div className="reaction-row"><span>😍 2</span><span>❤️ 7</span><span>😭 10</span><span>👍 1</span></div>
              <div className="player-controls"><div className="progress-line"><span /></div><div className="controls-left"><b>{isPlaying ? "Ⅱ" : "▶"}</b><b>»</b><b>◖))</b><span>{isPlaying ? "0:12" : "0:00"} / 13:44</span></div><div className="controls-right"><b>◖))</b><b>⚙</b><b>▣</b><b>⛶</b></div></div>
            </div>}
            <div className="feature-info"><div className="creator-ring"><span>{selectedYoutube ? "YT" : "SB"}</span><i>✓</i></div><div className="feature-copy"><h3>{selectedYoutube?.title ?? videoOfDay.title}</h3><p>{selectedYoutube ? <>{selectedYoutube.channelTitle} · <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(selectedYoutube.id)}`} target="_blank" rel="noreferrer">Open on YouTube ↗</a></> : videoOfDay.creator}</p>{selectedYoutube ? <><span className="youtube-attribution">Original title and thumbnail · YouTube</span>{selectedYoutube.madeForKids && <span className="youtube-content-note">Made for Kids · player tracking is disabled in StreamBox</span>}</> : <div className="tag-row"><span>RETRO GAMING</span><span>SYNTHWAVE LIVE</span><span>CHILL</span></div>}</div>{selectedYoutube && <button className="watch-button" onClick={() => setSelectedYoutube(null)}>Back to pick</button>}</div>
          </article>
        </section>

        <section className="content-section trending-section">
          <div className="section-title"><h2>Live Now / Trending Streams</h2><button>See all</button></div>
          <div className="stream-strip">{visibleStreams.map((video) => <VideoCard video={video} key={video.id} />)}{activeQuery && visibleStreams.length === 0 && <p className="no-results">No trending streams matched “{activeQuery}”.</p>}</div>
        </section>

        <section className="content-section clips-section">
          <div className="section-title"><h2>StreamBox Clips / Scrolls</h2><button>See all</button></div>
          <div className="clip-strip">{visibleClips.map((video) => <VideoCard video={video} portrait key={video.id} />)}{activeQuery && visibleClips.length === 0 && <p className="no-results">No clips matched “{activeQuery}”.</p>}</div>
        </section>

        <section className="content-section explore-section">
          <div className="section-title explore-heading"><div><span className="eyebrow">A LITTLE MORE LIKE YOU</span><h2>Explore</h2></div>{activeQuery ? <span className="query-label">Recommendations for “{activeQuery}”</span> : <span className="curated-label">✦ Updated for your curiosity</span>}</div>
          <div className="recommendation-rows">
            {filteredRows.filter((row) => row.items.length > 0).map((row) => <section className="recommendation-row" key={row.title}><div className="section-title"><h3>{row.title}</h3><button>See all</button></div><div className="stream-strip">{row.items.map((video) => <VideoCard video={video} key={video.id} />)}</div></section>)}
            {activeQuery && filteredRows.every((row) => row.items.length === 0) && <div className="empty-results"><span>⌕</span><h3>No recommendations found</h3><p>Try a different creator, video, or topic.</p></div>}
          </div>
        </section>
      </div>
      <footer className="site-footer"><span>StreamBox uses the official YouTube player for YouTube videos.</span><span><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms</a></span></footer>
    </main>
  );
}
