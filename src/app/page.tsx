"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { DEMO_FEED, searchDemoVideos } from "../lib/demo-library";
import type { Feed, YoutubeVideo } from "../types/videos";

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

function loadStoredVideos(key: string): YoutubeVideo[] {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as YoutubeVideo[]) : [];
  } catch {
    return [];
  }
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
  const [demoMode, setDemoMode] = useState(false);
  const [searchResults, setSearchResults] = useState<YoutubeVideo[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchNotice, setSearchNotice] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<YoutubeVideo | null>(null);
  const [playingError, setPlayingError] = useState("");
  const [watchHistory, setWatchHistory] = useState<YoutubeVideo[]>([]);
  const [savedVideos, setSavedVideos] = useState<YoutubeVideo[]>([]);
  const [playlistVideos, setPlaylistVideos] = useState<YoutubeVideo[]>([]);
  const [libraryView, setLibraryView] = useState<"history" | "saved" | "playlist" | null>(null);
  const [creatorFlow, setCreatorFlow] = useState<"broadcast" | "live" | null>(null);
  const [creatorSaved, setCreatorSaved] = useState(false);
  const [youtubeConsent, setYoutubeConsent] = useState(false);
  const [consentReady, setConsentReady] = useState(false);

  useEffect(() => {
    setWatchHistory(loadStoredVideos("streambox-history-v1"));
    setSavedVideos(loadStoredVideos("streambox-saved-v1"));
    setPlaylistVideos(loadStoredVideos("streambox-playlist-v1"));
  }, []);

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
      setDemoMode(false);
      return;
    }
    setFeedLoading(true);
    fetch("/api/youtube/discovery")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "YouTube feeds are unavailable.");
        const hasVideos = Boolean(
          payload.featured || payload.live?.length || payload.trending?.length || payload.shorts?.length || payload.explore?.some((row: { items?: YoutubeVideo[] }) => row.items?.length),
        );
        if (hasVideos) {
          setFeed(payload);
          setDemoMode(false);
          setFeedError("");
        } else {
          setFeed(DEMO_FEED);
          setDemoMode(true);
          setFeedError(payload.warnings?.length ? "Live video feeds are unavailable, so sample videos are shown." : "");
        }
      })
      .catch(() => {
        setFeed(DEMO_FEED);
        setDemoMode(true);
        setFeedError("Live video feeds are unavailable, so sample videos are shown.");
      })
      .finally(() => setFeedLoading(false));
  }, [consentReady, youtubeConsent]);

  function addToVideoList(video: YoutubeVideo, kind: "history" | "saved" | "playlist") {
    const key = `streambox-${kind}-v1`;
    const current = kind === "history" ? watchHistory : kind === "saved" ? savedVideos : playlistVideos;
    const next = [video, ...current.filter((item) => item.id !== video.id)].slice(0, 30);
    window.localStorage.setItem(key, JSON.stringify(next));
    if (kind === "history") setWatchHistory(next);
    else if (kind === "saved") setSavedVideos(next);
    else setPlaylistVideos(next);
  }

  async function searchVideos(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = draftQuery.trim();
    setActiveQuery(query);
    setSelectedVideo(null);
    setSearchResults([]);
    setSearchError("");
    setSearchNotice("");
    if (!query) return;
    if (!youtubeConsent) {
      setSearchError("Accept the YouTube search and privacy notice to search videos.");
      return;
    }
    setSearchLoading(true);
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
      const payload = await response.json();
      if (response.ok && payload.items?.length) {
        setSearchResults(payload.items);
        setSearchNotice("");
      } else {
        setSearchResults(searchDemoVideos(query));
        setSearchNotice("Showing matching sample videos while live search is unavailable.");
      }
    } catch {
      setSearchResults(searchDemoVideos(query));
      setSearchNotice("Showing matching sample videos while live search is unavailable.");
    } finally {
      setSearchLoading(false);
    }
  }

  async function playYoutubeVideo(video: YoutubeVideo) {
    setPlayingError("");
    if (video.source === "demo") {
      addToVideoList(video, "history");
      setSelectedVideo(video);
      document.getElementById("daily-video")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    try {
      const response = await fetch(`/api/youtube/videos/${encodeURIComponent(video.id)}`);
      const payload = await response.json();
      if (!response.ok || payload.embeddable === false) {
        setPlayingError(payload.error ?? "This video can’t be played in an embedded player.");
        return;
      }
      addToVideoList(video, "history");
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
    setSearchNotice("");
    setSelectedVideo(null);
  }

  const featured = selectedVideo ?? feed?.featured ?? null;

  return (
    <main className="streambox-page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="StreamBox home"><Image className="brand-logo" src="/streambox-logo.webp" alt="StreamBox" width={140} height={126} priority /></a>
        <div className="top-actions">
          <span className="guest-label"><span className="guest-avatar">G</span> Guest</span>
          <button className="broadcast-button" onClick={() => { setCreatorFlow("broadcast"); setCreatorSaved(false); }}><span className="broadcast-icon">◉</span> Broadcast</button>
          <button className="go-live" onClick={() => { setCreatorFlow("live"); setCreatorSaved(false); }}><span />GO LIVE</button>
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
          <div className="section-title"><div><span className="eyebrow">{searchNotice ? "SAMPLE LIBRARY" : "YOUTUBE SEARCH"}</span><h2>Results for “{activeQuery}”</h2></div><span className="curated-label">{searchNotice ? "Preview content" : "YouTube videos"}</span></div>
          {searchLoading && <EmptyRow loading emptyText="" />}
          {!searchLoading && searchError && <p className="youtube-message youtube-error">{searchError}</p>}
          {!searchLoading && searchNotice && <p className="demo-notice">{searchNotice}</p>}
          {!searchLoading && !searchError && searchResults.length > 0 && <div className="youtube-result-grid">{searchResults.map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div>}
          {!searchLoading && !searchError && searchResults.length === 0 && <EmptyRow loading={false} emptyText={searchNotice ? "No matching sample videos. Reconnect live search for the full YouTube catalogue." : "No YouTube results for this search."} />}
        </section>}

        {demoMode && feed && <p className="demo-notice" role="status">Sample videos are shown for the UI preview while live YouTube feeds are unavailable.</p>}

        <section className="daily-section" id="daily-video" aria-label="Video of the day">
          <div className="section-title"><div><span className="eyebrow">{selectedVideo ? "PLAYING FROM YOUTUBE" : demoMode ? "STREAMBOX SAMPLE PICK" : "YOUTUBE TRENDING PICK"}</span><h2>{selectedVideo ? "Now Playing" : demoMode ? "Preview Pick" : "Video of the Day"}</h2></div><span className="curated-label">{selectedVideo ? "Official YouTube player" : demoMode ? "Sample selection" : "YouTube · Trending"}</span></div>
          <article className="featured-stream">
            {selectedVideo ? <div className="youtube-player-wrap"><iframe className="youtube-player" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selectedVideo.id)}?rel=0&playsinline=1`} title={selectedVideo.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : featured ? <button className="featured-poster" onClick={() => playYoutubeVideo(featured)} aria-label={`Play ${featured.title}`}>
              {featured.thumbnail && <Image src={featured.thumbnail} alt={featured.title} fill priority sizes="(max-width: 900px) 100vw, 1150px" unoptimized />}
              <span className="featured-play" aria-hidden="true">▶</span><span className="featured-source">▶ {demoMode ? "SAMPLE VIDEO" : "YOUTUBE · TRENDING"}</span>
            </button> : <div className="featured-empty"><p>{feedLoading ? "Finding today’s video on YouTube…" : !youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "No featured YouTube video is available right now."}</p></div>}
            {featured && <div className="feature-info"><div className="creator-ring"><span>YT</span><i>✓</i></div><div className="feature-copy"><h3>{featured.title}</h3><p>{featured.channelTitle} · <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(featured.id)}`} target="_blank" rel="noreferrer">Open on YouTube ↗</a></p><span className="youtube-attribution">{[formatViews(featured.viewCount), formatPublished(featured.publishedAt)].filter(Boolean).join(" · ")} · YouTube</span>{selectedVideo?.madeForKids && <span className="youtube-content-note">Made for Kids · YouTube player loaded without StreamBox tracking</span>}</div><div className="feature-actions"><button className="watch-button" onClick={() => addToVideoList(featured, "saved")}>{savedVideos.some((video) => video.id === featured.id) ? "Saved ✓" : "Save ♡"}</button><button className="watch-button" onClick={() => addToVideoList(featured, "playlist")}>Add to playlist ＋</button>{selectedVideo && <button className="watch-button" onClick={() => setSelectedVideo(null)}>Back to pick</button>}</div></div>}
          </article>
          {playingError && <p className="youtube-message youtube-error">{playingError}</p>}
        </section>

        <section className="content-section trending-section">
          <div className="section-title"><h2>Live Now / Trending Streams</h2><span className="curated-label">YouTube broadcasts</span></div>
          {feed?.live.length ? <div className="stream-strip">{feed.live.map((video) => <VideoCard key={video.id} video={video} live onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={!youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : demoMode ? "Live broadcasts appear here when the YouTube connection is available." : feedError || "No public YouTube broadcasts are live in this region right now."} />}
        </section>

        <section className="content-section trending-section">
          <div className="section-title"><h2>{demoMode ? "Sample videos" : "Trending on YouTube"}</h2><span className="curated-label">{demoMode ? "Preview collection" : "Popular in India"}</span></div>
          {feed?.trending.length ? <div className="stream-strip">{feed.trending.map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={!youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "YouTube has no trending videos available for this region."} />}
        </section>

        <section className="content-section clips-section">
          <div className="section-title"><div><h2>{demoMode ? "Short films to explore" : "Trending YouTube Shorts"}</h2><span className="shorts-subtitle">{demoMode ? "Sample short films" : "Popular #shorts published in the last 30 days"}</span></div><span className="curated-label">{demoMode ? "Preview collection" : "YouTube"}</span></div>
          {feed?.shorts.length ? <div className="clip-strip">{feed.shorts.map((video) => <VideoCard key={video.id} video={video} portrait onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={!youtubeConsent && consentReady ? "Accept the YouTube terms and privacy notice above to load video feeds." : feedError || "No popular #shorts videos were returned."} />}
          {feed?.shorts.length ? <p className="shorts-notice">{feed.shortsNotice}</p> : null}
        </section>

        <section className="content-section explore-section">
          <div className="section-title explore-heading"><div><span className="eyebrow">{demoMode ? "STREAMBOX PREVIEW LIBRARY" : "REAL VIDEOS FROM YOUTUBE"}</span><h2>Explore</h2></div><span className="curated-label">{demoMode ? "Sample collections" : "Popular topic searches"}</span></div>
          {feed?.warnings.length ? <p className="youtube-message youtube-error">Some feeds could not load: {feed.warnings.join(", ")}.</p> : null}
          <div className="recommendation-rows">
            {feed?.explore.map((row) => <section className="recommendation-row" key={row.title}><div className="section-title"><h3>{row.title}</h3><span className="youtube-attribution">YouTube</span></div>{row.items.length ? <div className="stream-strip">{row.items.map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={feedLoading} emptyText={feedError || "No videos were found for this topic."} />}</section>)}
            {feedLoading && !feed && <EmptyRow loading emptyText="" />}
            {!youtubeConsent && consentReady && !feed && <EmptyRow loading={false} emptyText="Accept the YouTube terms and privacy notice above to load video feeds." />}
            {feedError && !feed && <p className="youtube-message youtube-error">{feedError}</p>}
          </div>
        </section>

        <section className="content-section library-section" aria-label="Your StreamBox library">
          <div className="section-title"><div><span className="eyebrow">YOUR STREAMBOX</span><h2>Pick up where you left off</h2></div><span className="curated-label">Saved in this browser</span></div>
          <div className="library-grid">
            <button className="library-card" onClick={() => setLibraryView("history")}><span>◴</span><strong>History</strong><small>{watchHistory.length ? `${watchHistory.length} recently watched` : "Recently watched videos, all in one place."}</small></button>
            <button className="library-card" onClick={() => setLibraryView("saved")}><span>♡</span><strong>Saved</strong><small>{savedVideos.length ? `${savedVideos.length} saved videos` : "Videos you want to come back to."}</small></button>
            <button className="library-card" onClick={() => setLibraryView("playlist")}><span>☷</span><strong>Custom Playlists</strong><small>{playlistVideos.length ? `${playlistVideos.length} in your playlist` : "Build a collection for later."}</small></button>
          </div>
          {libraryView && <div className="library-panel" aria-live="polite">
            <div className="section-title"><h3>{libraryView === "history" ? "History" : libraryView === "saved" ? "Saved videos" : "Custom playlist"}</h3><div className="library-panel-actions"><button onClick={() => setLibraryView(null)}>Close</button><button onClick={() => { const key = `streambox-${libraryView}-v1`; window.localStorage.removeItem(key); if (libraryView === "history") setWatchHistory([]); else if (libraryView === "saved") setSavedVideos([]); else setPlaylistVideos([]); }}>Clear</button></div></div>
            {(libraryView === "history" ? watchHistory : libraryView === "saved" ? savedVideos : playlistVideos).length ? <div className="stream-strip">{(libraryView === "history" ? watchHistory : libraryView === "saved" ? savedVideos : playlistVideos).map((video) => <VideoCard key={video.id} video={video} onPlay={playYoutubeVideo} />)}</div> : <EmptyRow loading={false} emptyText="Nothing here yet. Open a video, then save it or add it to your playlist." />}
          </div>}
        </section>
      </div>

      {creatorFlow && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreatorFlow(null); }}>
        <section className="creator-dialog" role="dialog" aria-modal="true" aria-labelledby="creator-dialog-title">
          <button className="dialog-close" aria-label="Close" onClick={() => setCreatorFlow(null)}>×</button>
          <span className="eyebrow">STREAMBOX CREATOR STUDIO · UI PREVIEW</span>
          <h2 id="creator-dialog-title">{creatorFlow === "live" ? "Set up a live stream" : "Create a broadcast"}</h2>
          <p className="dialog-intro">Plan the title and audience for your stream. Uploading and live transmission will connect in a later release.</p>
          <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); window.localStorage.setItem("streambox-creator-draft-v1", JSON.stringify({ mode: creatorFlow, title: data.get("title"), category: data.get("category"), visibility: data.get("visibility"), savedAt: new Date().toISOString() })); setCreatorSaved(true); }}>
            <label>Stream title<input name="title" required maxLength={100} placeholder="Give your stream a title" /></label>
            <label>Category<select name="category" defaultValue="Entertainment"><option>Entertainment</option><option>Gaming</option><option>Music</option><option>Education</option><option>Live events</option></select></label>
            <label>Who can watch?<select name="visibility" defaultValue="Public"><option>Public</option><option>Unlisted</option><option>Private</option></select></label>
            {creatorSaved && <p className="demo-notice" role="status">Your {creatorFlow === "live" ? "stream setup" : "broadcast draft"} is saved in this browser preview.</p>}
            <div className="dialog-actions"><button type="button" className="explore-button" onClick={() => setCreatorFlow(null)}>Close</button><button type="submit" className="search-button">{creatorFlow === "live" ? "Save stream setup" : "Save broadcast draft"}</button></div>
          </form>
        </section>
      </div>}
      <footer className="site-footer"><span>StreamBox uses YouTube’s official Data API and player. YouTube titles, thumbnails, and videos are provided by YouTube.</span><span><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms</a></span></footer>
    </main>
  );
}
