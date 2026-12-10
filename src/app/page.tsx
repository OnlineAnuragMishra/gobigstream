"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type Video = {
  id: number;
  title: string;
  creator: string;
  source: "YouTube" | "Facebook" | "Vimeo";
  category: string;
  duration: string;
  views: string;
  age: string;
  publishedHours: number;
  colors: string;
  art: string;
  tags: string[];
};

const videos: Video[] = [
  { id: 1, title: "The quiet art of starting over", creator: "Maya Chen", source: "YouTube", category: "Ideas", duration: "12:48", views: "248K", age: "2 days ago", publishedHours: 48, colors: "sunset", art: "🌅", tags: ["Ideas", "Lifestyle", "Stories"] },
  { id: 2, title: "I built a tiny cabin in the woods", creator: "Field Notes", source: "Vimeo", category: "Documentary", duration: "18:22", views: "91K", age: "1 week ago", publishedHours: 168, colors: "forest", art: "🏡", tags: ["Documentary", "Travel", "Lifestyle"] },
  { id: 3, title: "Why everything you know about sleep is changing", creator: "The Curious Mind", source: "YouTube", category: "Science", duration: "21:06", views: "1.2M", age: "5 days ago", publishedHours: 120, colors: "night", art: "🌙", tags: ["Science", "Ideas", "Learning"] },
  { id: 4, title: "A Sunday in Kyoto, filmed on 35mm", creator: "Ari & Away", source: "Facebook", category: "Travel", duration: "09:14", views: "42K", age: "3 days ago", publishedHours: 72, colors: "temple", art: "⛩️", tags: ["Travel", "Culture", "Lifestyle"] },
  { id: 5, title: "Making a meal from the last things in my fridge", creator: "Dinner, Maybe", source: "YouTube", category: "Food", duration: "14:37", views: "386K", age: "1 day ago", publishedHours: 24, colors: "kitchen", art: "🍋", tags: ["Food", "Lifestyle"] },
  { id: 6, title: "The ocean has a sound you have never heard", creator: "Blue Planet Lab", source: "Vimeo", category: "Science", duration: "16:51", views: "723K", age: "6 days ago", publishedHours: 144, colors: "ocean", art: "🐋", tags: ["Science", "Documentary", "Nature"] },
  { id: 7, title: "Learning to draw by drawing badly", creator: "Theo Makes", source: "YouTube", category: "Creativity", duration: "11:03", views: "107K", age: "4 days ago", publishedHours: 96, colors: "studio", art: "🎨", tags: ["Creativity", "Learning", "Ideas"] },
  { id: 8, title: "A train ride through the Swiss Alps", creator: "Elsewhere, Slowly", source: "Facebook", category: "Travel", duration: "24:10", views: "512K", age: "2 weeks ago", publishedHours: 336, colors: "alps", art: "🚞", tags: ["Travel", "Nature", "Documentary"] },
  { id: 9, title: "Three easy ways to use ripe mangoes", creator: "Good Things Kitchen", source: "YouTube", category: "Food", duration: "08:32", views: "76K", age: "1 day ago", publishedHours: 24, colors: "kitchen", art: "🥭", tags: ["Food", "Lifestyle"] },
];

export default function Home() {
  const [draftQuery, setDraftQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [mode, setMode] = useState<"home" | "latest" | "search">("home");
  const [selected, setSelected] = useState<Video | null>(null);

  const visible = useMemo(() => {
    let results = [...videos];
    if (mode === "latest") results.sort((a, b) => a.publishedHours - b.publishedHours);
    if (mode === "search" && activeQuery) {
      const query = activeQuery.toLowerCase();
      results = results.filter((video) =>
        [video.title, video.creator, video.category, video.source, ...video.tags]
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }
    return results;
  }, [activeQuery, mode]);

  const related = selected
    ? videos
        .filter(
          (video) =>
            video.id !== selected.id &&
            video.tags.some((tag) => selected.tags.includes(tag)),
        )
        .slice(0, 3)
    : [];

  function searchVideos(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActiveQuery(draftQuery.trim());
    setMode("search");
  }

  function exploreLatest() {
    setDraftQuery("");
    setActiveQuery("");
    setMode("latest");
  }

  const sectionTitle = mode === "latest" ? "Fresh from across the web" : activeQuery ? "Results for “" + activeQuery + "”" : "Videos to explore";

  return (
    <main className="streambox-page">
      <header className="topbar">
        <a className="brand" href="#" aria-label="StreamBox home">
          <Image className="brand-logo" src="/streambox-logo.webp" alt="StreamBox" width={140} height={126} priority />
        </a>
        <div className="account-actions">
          <span className="guest-label"><span className="guest-avatar">G</span>Guest</span>
          <button className="broadcast-button" onClick={() => alert("Creator channels and broadcast tools are coming soon.")}>
            <span className="broadcast-icon">◉</span> Broadcast
          </button>
        </div>
      </header>

      <section className="discovery">
        <div className="discovery-mark" aria-hidden="true"><span>▶</span></div>
        <div className="eyebrow">A MORE THOUGHTFUL WAY TO WATCH</div>
        <h1>Find your next favorite<span>.</span></h1>
        <p className="intro-copy">Good videos, from everywhere. Take a breath and see where curiosity leads.</p>

        <form className="search-form" onSubmit={searchVideos}>
          <label className="search-box">
            <span className="search-symbol">⌕</span>
            <input
              aria-label="Search videos and topics"
              placeholder="Search a video, creator, or topic"
              value={draftQuery}
              onChange={(event) => setDraftQuery(event.target.value)}
            />
            <span className="search-hint">↵</span>
          </label>
          <div className="search-actions">
            <button className="search-button" type="submit">Search videos &amp; topics <span>↗</span></button>
            <button className="latest-button" type="button" onClick={exploreLatest}>Explore latest <span>↓</span></button>
          </div>
        </form>
        <div className="quiet-promise"><span>✦</span> No account needed to explore</div>
      </section>

      {mode !== "home" && (
        <section className="video-section" aria-live="polite">
          <div className="section-heading">
            <div>
              <div className="eyebrow section-eyebrow"><span className="eyebrow-rule" /> {mode === "latest" ? "LATEST VIDEOS" : "VIDEO SEARCH"}</div>
              <h2>{sectionTitle}</h2>
            </div>
            <span className="video-count">{visible.length} videos</span>
          </div>
          {visible.length > 0 ? (
            <div className="video-grid">
              {visible.map((video) => (
                <button className="video-card" key={video.id} onClick={() => setSelected(video)}>
                  <span className={"thumbnail " + video.colors}>
                    <span className="thumb-art">{video.art}</span>
                    <span className="duration">{video.duration}</span>
                  </span>
                  <span className="card-meta">
                    <span className="creator-avatar">{video.creator.charAt(0)}</span>
                    <span className="card-text">
                      <strong>{video.title}</strong>
                      <span className="creator-name">{video.creator}</span>
                      <span className="video-stats">{video.source} <i>·</i> {video.age}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>⌕</span>
              <h3>No matches in this sample collection</h3>
              <p>Try another video, creator, or topic.</p>
            </div>
          )}
        </section>
      )}

      <section className="library-section" aria-label="Your library">
        <div className="section-heading library-heading">
          <div>
            <div className="eyebrow section-eyebrow"><span className="eyebrow-rule" /> YOUR LIBRARY</div>
            <h2>Pick up where you left off</h2>
          </div>
        </div>
        <div className="library-grid">
          <article className="library-card">
            <span className="library-icon history-icon">◷</span>
            <span className="library-copy">
              <span className="library-kicker">01 · YOUR WATCH TRAIL</span>
              <strong>History</strong>
              <span>Recently watched videos, all in one place.</span>
            </span>
            <span className="library-arrow">↗</span>
          </article>
          <article className="library-card">
            <span className="library-icon saved-icon">♡</span>
            <span className="library-copy">
              <span className="library-kicker">02 · KEEP THE GOOD ONES</span>
              <strong>Saved</strong>
              <span>Videos you want to come back to.</span>
            </span>
            <span className="library-arrow">↗</span>
          </article>
          <article className="library-card">
            <span className="library-icon playlist-icon">≡</span>
            <span className="library-copy">
              <span className="library-kicker">03 · MAKE IT YOURS</span>
              <strong>Playlist</strong>
              <span>Collections for whatever you're into.</span>
            </span>
            <span className="library-arrow">↗</span>
          </article>
        </div>
      </section>
      <footer className="page-footer"><span>streambox</span><i>Curiosity, without the noise.</i><span>Preview edition</span></footer>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <section className="watch-modal" role="dialog" aria-modal="true" aria-label={"Video details: " + selected.title} onClick={(event) => event.stopPropagation()}>
            <button className="close-modal" onClick={() => setSelected(null)} aria-label="Close">×</button>
            <div className={"watch-screen " + selected.colors}>
              <span className="watch-art">{selected.art}</span>
              <span className="watch-source"><span className={"source-dot " + selected.source.toLowerCase()} /> {selected.source} video</span>
            </div>
            <div className="watch-details">
              <div>
                <div className="eyebrow section-eyebrow">{selected.category} <span>·</span> {selected.duration}</div>
                <h2>{selected.title}</h2>
                <p>{selected.creator} &nbsp;·&nbsp; {selected.views} views &nbsp;·&nbsp; {selected.age}</p>
              </div>
            </div>
            <div className="playback-note">Source playback will be connected as platform integrations are added.</div>
            <div className="related-heading"><h3>Related to this</h3><span>Picked by shared topics</span></div>
            <div className="related-list">
              {related.map((video) => (
                <button className="related-item" key={video.id} onClick={() => setSelected(video)}>
                  <span className={"related-art " + video.colors}>{video.art}</span>
                  <span><strong>{video.title}</strong><small>{video.creator} · {video.source}</small></span>
                  <span className="related-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
