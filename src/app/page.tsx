"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type YoutubeVideo = {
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
};

type ExploreRow = { title: string; items: YoutubeVideo[] };
type Feed = {
  featured: YoutubeVideo | null;
  live: YoutubeVideo[];
  trending: YoutubeVideo[];
  shorts: YoutubeVideo[];
  explore: ExploreRow[];
  warnings: string[];
  shortsNotice: string;
};

function formatViews(value?: string) {
  if (!value) return "";
  return `${Number(value).toLocaleString()} views`;
}

function formatPublished(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatDuration(seconds: number | null) {
  if (seconds === null) return "";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function saveYoutubeConsent(accepted: boolean) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = accepted
    ? `streambox-youtube-consent=accepted; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
    : `streambox-youtube-consent=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

function VideoCard({ video, portrait = false, live = false, onPlay }: { video: YoutubeVideo; portrait?: boolean; live?: boolean; onPlay: (video: YoutubeVideo) => void }) {
  return (
    <button className={portrait ? "youtube-card youtube-card-portrait" : "youtube-card"} onClick={() => onPlay(video)} aria-label={`Play ${video.title} by ${video.channelTitle}`}>
      <span className="youtube-card-image">
        {video.thumbnail && <Image src={video.thumbnail} alt={video.title} fill sizes={portrait ? "160px" : "(max-width: 700px) 75vw, 320px"} unoptimized />}
        {live && <span className="youtube-live-badge"><i />LIVE</span>}
        <span className="youtube-duration">{formatDuration(video.durationSeconds)}</span>
      </span>
      <span className="youtube-card-copy">
        <strong>{video.title}</strong>
        <small>{video.channelTitle}</small>
        <small>{live ? "Live on YouTube" : [formatViews(video.viewCount), formatPublished(video.publishedAt)].filter(Boolean).join(" · ")}</small>
        <span className="youtube-attribution">▶ YouTube</span>
      </span>
    </button>
  );
}

function EmptyRow({ loading, emptyText }: { loading: boolean; emptyText: string }) {
  return <p className="youtube-message">{loading ? "Loading YouTube videos…" : emptyText}</p>;
}

export default function Home() {
  const [draftQuery, setDraftQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState("");
  const [searchResults, setSearchResults] = useState<YoutubeVideo[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<YoutubeVideo | null>(null);
  const [playingError, setPlayingError] = useState("");
  const [youtubeConsent, setYoutubeConsent] = useState(false);
  const [consentReady, setConsentReady] = useState(false);

  useEffect(() => {
    const accepted = window.localStorage.getItem("streambox-youtube-consent-v1") === "accepted";
    setYoutubeConsent(accepted);
    if (accepted) saveYoutubeConsent(true);
    setConsentReady(true);
  }, []);

  useEffect(() => {
    if (!consentReady) return;
    if (!youtubeConsent) {
      setFeed(null);
      setFeedLoading(false);
      setFeedError("");
      return;
    }
    setFeedLoading(true);
    fetch("/api/youtube/discovery")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "YouTube feeds are unavailable.");
        setFeed(payload);
      })
      .catch((error: Error) => setFeedError(error.message || "YouTube feeds are unavailable."))
      .finally(() => setFeedLoading(false));
  }, [consentReady, youtubeConsent]);

  async function searchVideos(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = draftQuery.trim();
    setActiveQuery(query);
    setSelectedVideo(null);
    setSearchResults([]);
    setSearchError("");
    if (!query) return;
    if (!youtubeConsent) {
      setSearchError("Accept the YouTube search and privacy notice to search videos.");
      return;
    }
    setSearchLoading(true);
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "YouTube search is temporarily unavailable.");
      setSearchResults(payload.items ?? []);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Couldn’t reach YouTube search. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  }

  async function playYoutubeVideo(video: YoutubeVideo) {
    setPlayingError("");
    try {
      const response = await fetch(`/api/youtube/videos/${encodeURIComponent(video.id)}`);
      const payload = await response.json();
      if (!response.ok || payload.embeddable === false) {
        setPlayingError(payload.error ?? "This video can’t be played in an embedded player.");
        return;
      }
      setSelectedVideo({ ...video, madeForKids: payload.madeForKids === true });
      document.getElementById("daily-video")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setPlayingError("Couldn’t confirm this video’s playback status. Please try another result.");
    }
  }

  function exploreLatest() {
    setDraftQuery("");
    setActiveQuery("");
    setSearchResults([]);
    setSearchError("");
    setSelectedVideo(null);
  }

  const featured = selectedVideo ?? feed?.featured ?? null;

  return (
    <main className="streambox-page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="StreamBox home"><Image className="brand-logo" src="/streambox-logo.webp" alt="StreamBox" width={140} height={126} priority /></a>
        <div className="top-actions">
          <span className="guest-label"><span className="guest-avatar">G</span> Guest</span>
          <button className="broadcast-button" onClick={() => window.alert("StreamBox broadcasting tools are coming soon.")}><span className="broadcast-icon">◉</span> Broadcast</button>
          <button className="go-live" onClick={() => window.alert("StreamBox Go Live setup is coming soon.")}><span />GO LIVE</button>
          <button className={notificationsOpen ? "icon-button selected" : "icon-button"} aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}>♧</button>
        </div>
        {notificationsOpen && <div className="notification-popover"><strong>You’re all caught up</strong><span>Live alerts from creators you follow will appear here.</span></div>}
      </header>

      <div className="main-content">
        <section className="search-section">
          <div className="search-copy"><span className="eyebrow">YOUR NEXT FAVORITE IS OUT THERE</span><h1>Find something worth watching.</h1></div>
          <form className="search-form" onSubmit={searchVideos}>
            <label className="search-box"><span>⌕</span><input aria-label="Search videos and topics" placeholder="Search videos, creators, streams, or topics..." value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} /><span className="search-shortcut">↵</span></label>
            <div className="search-actions"><button type="submit" className="search-button" disabled={!consentReady || !youtubeConsent || searchLoading}>{searchLoading ? "Searching…" : "Search videos & topics"} <span>↗</span></button><button type="button" className="explore-button" onClick={exploreLatest}>Explore latest <span>↓</span></button></div>
            <label className="youtube-consent"><input type="checkbox" checked={youtubeConsent} disabled={!consentReady} onChange={(event) => { const accepted = event.target.checked; setYoutubeConsent(accepted); if (accepted) { window.localStorage.setItem("streambox-youtube-consent-v1", "accepted"); saveYoutubeConsent(true); } else { window.localStorage.removeItem("streambox-youtube-consent-v1"); saveYoutubeConsent(false); setSearchResults([]); setSelectedVideo(null); } }} /><span>I agree to the <a href="/terms" target="_blank" rel="noreferrer">StreamBox Terms</a> and <a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms of Service</a>. See the <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span></label>
          </form>
        </section>

        {activeQuery && <section className="youtube-results" aria-live="polite">
          <div className="section-title"><div><span className="eyebrow">YOUTUBE SEARCH</span><h2>Results for “{activeQuery}”</h2></div><span className="curated-label">YouTube videos</span></div>
          {searchLoading && <EmptyRow loading emptyText="" />}
          {!searchLoading && searchError && <p className="youtube-message youtube-error">{searchError}</p>}
          {!searchLoading && !searchError && searchResults.length > 0 && <div className="youtube-result-grid">{searchResults.map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div>}
          {!searchLoading && !searchError && searchResults.length === 0 && <EmptyRow loading={false} emptyText="No YouTube results for this search." />}
        </section>}

        <section className="daily-section" id="daily-video" aria-label="Video of the day">
          <div className="section-title"><div><span className="eyebrow">{selectedVideo ? "PLAYING FROM YOUTUBE" : "YOUTUBE TRENDING PICK"}</span><h2>{selectedVideo ? "Now Playing" : "Video of the Day"}</h2></div><span className="curated-label">{selectedVideo ? "Official YouTube player" : "YouTube · Trending"}</span></div>
          <article className="featured-stream">
            {selectedVideo ? <div className="youtube-player-wrap"><iframe className="youtube-player" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selectedVideo.id)}?rel=0&playsinline=1`} title={selectedVideo.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : featured ? <button className="featured-poster" onClick={() => playYoutubeVideo(featured)} aria-label={`Play ${featured.title}`}>
              {featured.thumbnail && <Image src={featured.thumbnail} alt={featured.title} fill priority sizes="(max-width: 900px) 100vw, 1150px" unoptimized />}
              <span className="featured-play" aria-hidden="true">▶</span><span className="featured-source">▶ YouTube · TRENDING</span>
            </button> : <div className="featured-empty"><p>{feedLoading ? "Finding today’s video on YouTube…" : !youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "No featured YouTube video is available right now."}</p></div>}
            {featured && <div className="feature-info"><div className="creator-ring"><span>YT</span><i>✓</i></div><div className="feature-copy"><h3>{featured.title}</h3><p>{featured.channelTitle} · <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(featured.id)}`} target="_blank" rel="noreferrer">Open on YouTube ↗</a></p><span className="youtube-attribution">{[formatViews(featured.viewCount), formatPublished(featured.publishedAt)].filter(Boolean).join(" · ")} · YouTube</span>{selectedVideo?.madeForKids && <span className="youtube-content-note">Made for Kids · YouTube player loaded without StreamBox tracking</span>}</div>{selectedVideo && <button className="watch-button" onClick={() => setSelectedVideo(null)}>Back to pick</button>}</div>}
          </article>
          {playingError && <p className="youtube-message youtube-error">{playingError}</p>}
        </section>

        <section className="content-section trending-section">
          <div className="section-title"><h2>Live Now / Trending Streams</h2><span className="curated-label">YouTube broadcasts</span></div>
          {feed?.live.length ? <div className="stream-strip">{feed.live.map((video) => <VideoCard key={video.id} video={video} live onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={!youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "No public YouTube broadcasts are live in this region right now."} />}
        </section>

        <section className="content-section trending-section">
          <div className="section-title"><h2>Trending on YouTube</h2><span className="curated-label">Popular in India</span></div>
          {feed?.trending.length ? <div className="stream-strip">{feed.trending.map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={!youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "YouTube has no trending videos available for this region."} />}
        </section>

        <section className="content-section clips-section">
          <div className="section-title"><div><h2>Trending YouTube Shorts</h2><span className="shorts-subtitle">Popular #shorts published in the last 30 days</span></div><span className="curated-label">YouTube</span></div>
          {feed?.shorts.length ? <div className="clip-strip">{feed.shorts.map((video) => <VideoCard key={video.id} video={video} portrait onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={!youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "No popular #shorts videos were returned."} />}
          {feed?.shorts.length ? <p className="shorts-notice">{feed.shortsNotice}</p> : null}
        </section>

        <section className="content-section explore-section">
          <div className="section-title explore-heading"><div><span className="eyebrow">REAL VIDEOS FROM YOUTUBE</span><h2>Explore</h2></div><span className="curated-label">Popular topic searches</span></div>
          {feed?.warnings.length ? <p className="youtube-message youtube-error">Some feeds could not load: {feed.warnings.join(", ")}.</p> : null}
          <div className="recommendation-rows">
            {feed?.explore.map((row) => <section className="recommendation-row" key={row.title}><div className="section-title"><h3>{row.title}</h3><span className="youtube-attribution">YouTube</span></div>{row.items.length ? <div className="stream-strip">{row.items.map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={feedError || "No videos were found for this topic."} />}</section>)}
            {feedLoading && !feed && <EmptyRow loading emptyText="" />}
            {!youtubeConsent && consentReady && !feed && <EmptyRow loading={false} emptyText="Accept the YouTube terms and privacy notice above to load video feeds." />}
            {feedError && !feed && <p className="youtube-message youtube-error">{feedError}</p>}
          </div>
        </section>
      </div>
      <footer className="site-footer"><span>StreamBox uses YouTube’s official Data API and player. YouTube titles, thumbnails, and videos are provided by YouTube.</span><span><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms</a></span></footer>
    </main>
  );
}
