"use client";

import { useMemo, useState } from "react";

type Video = { id: number; title: string; creator: string; source: "YouTube" | "Facebook" | "Vimeo"; category: string; duration: string; views: string; age: string; colors: string; art: string; tags: string[] };

const videos: Video[] = [
  { id: 1, title: "The quiet art of starting over", creator: "Maya Chen", source: "YouTube", category: "Ideas", duration: "12:48", views: "248K", age: "2 days ago", colors: "sunset", art: "🌅", tags: ["Ideas", "Lifestyle", "Stories"] },
  { id: 2, title: "I built a tiny cabin in the woods", creator: "Field Notes", source: "Vimeo", category: "Documentary", duration: "18:22", views: "91K", age: "1 week ago", colors: "forest", art: "🏡", tags: ["Documentary", "Travel", "Lifestyle"] },
  { id: 3, title: "Why everything you know about sleep is changing", creator: "The Curious Mind", source: "YouTube", category: "Science", duration: "21:06", views: "1.2M", age: "5 days ago", colors: "night", art: "🌙", tags: ["Science", "Ideas", "Learning"] },
  { id: 4, title: "A Sunday in Kyoto, filmed on 35mm", creator: "Ari & Away", source: "Facebook", category: "Travel", duration: "09:14", views: "42K", age: "3 days ago", colors: "temple", art: "⛩️", tags: ["Travel", "Culture", "Lifestyle"] },
  { id: 5, title: "Making a meal from the last things in my fridge", creator: "Dinner, Maybe", source: "YouTube", category: "Food", duration: "14:37", views: "386K", age: "1 day ago", colors: "kitchen", art: "🍋", tags: ["Food", "Lifestyle"] },
  { id: 6, title: "The ocean has a sound you have never heard", creator: "Blue Planet Lab", source: "Vimeo", category: "Science", duration: "16:51", views: "723K", age: "6 days ago", colors: "ocean", art: "🐋", tags: ["Science", "Documentary", "Nature"] },
  { id: 7, title: "Learning to draw by drawing badly", creator: "Theo Makes", source: "YouTube", category: "Creativity", duration: "11:03", views: "107K", age: "4 days ago", colors: "studio", art: "🎨", tags: ["Creativity", "Learning", "Ideas"] },
  { id: 8, title: "A train ride through the Swiss Alps", creator: "Elsewhere, Slowly", source: "Facebook", category: "Travel", duration: "24:10", views: "512K", age: "2 weeks ago", colors: "alps", art: "🚞", tags: ["Travel", "Nature", "Documentary"] },
  { id: 9, title: "Three easy ways to use ripe mangoes", creator: "Good Things Kitchen", source: "YouTube", category: "Food", duration: "08:32", views: "76K", age: "1 day ago", colors: "kitchen", art: "🥭", tags: ["Food", "Lifestyle"] },
];
const filters = ["For you", "Trending", "Documentary", "Travel", "Science", "Food", "Ideas", "Creativity"];

export default function Home() {
  const [active, setActive] = useState("For you");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Video | null>(null);
  const visible = useMemo(() => videos.filter((video) => {
    const categoryMatch = active === "For you" || active === "Trending" || video.tags.includes(active);
    const q = query.trim().toLowerCase();
    const queryMatch = !q || [video.title, video.creator, video.category, video.source, ...video.tags].join(" ").toLowerCase().includes(q);
    return categoryMatch && queryMatch;
  }), [active, query]);
  const related = selected ? videos.filter((video) => video.id !== selected.id && video.tags.some((tag) => selected.tags.includes(tag))).slice(0, 3) : [];
  const sectionTitle = active === "For you" ? "Picked for your curious side" : active === "Trending" ? "What people are watching" : "Explore " + active.toLowerCase();

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="StreamBox home"><span className="brand-mark">s</span><span>stream<span className="brand-light">box</span></span></a>
        <div className="search-wrap"><span className="search-icon">⌕</span><input aria-label="Search videos" placeholder="Search videos, creators, topics..." value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></div>
        <div className="top-actions"><button className="icon-button" aria-label="Notifications">♧</button><button className="avatar" aria-label="Your profile">J</button></div>
      </header>
      <div className="layout">
        <aside className="sidebar">
          <div className="side-label">DISCOVER</div>
          <nav className="side-nav" aria-label="Video categories">{filters.map((filter, index) => <button key={filter} onClick={() => setActive(filter)} className={active === filter ? "side-link active" : "side-link"}><span className="nav-icon">{["⌂", "↗", "▤", "⌖", "✳", "♨", "✦", "✎"][index]}</span>{filter}{filter === "Trending" && <span className="live-dot" />}</button>)}</nav>
          <div className="side-bottom"><div className="side-label">YOUR SPACE</div><button className="side-link muted"><span className="nav-icon">♡</span>Saved videos</button><div className="sidebar-note"><span className="note-spark">✦</span><strong>A little more you.</strong><p>Sign in to save videos and tune your recommendations.</p><button onClick={() => alert("Sign-in is coming soon.")}>Create an account <span>→</span></button></div><div className="side-footer">About&nbsp;&nbsp; · &nbsp;&nbsp;Guidelines&nbsp;&nbsp; · &nbsp;&nbsp;Privacy<br /><span>© 2025 StreamBox</span></div></div>
        </aside>
        <section className="content">
          <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT FAVORITE THING</div><h1>Good things find you<span className="period">.</span></h1><p className="welcome-copy">A world of videos, thoughtfully brought together.</p></div><div className="date-chip"><span className="date-sun">☼</span> A fresh mix for today</div></div>
          <section className="hero-card"><div className="hero-copy"><span className="hero-kicker">A DIFFERENT KIND OF VIDEO FEED</span><h2>More curious.<br />Less scrolling.</h2><p>Discover thoughtful videos from across the web, picked to match what you love.</p><button className="hero-button" onClick={() => document.getElementById("video-grid")?.scrollIntoView({ behavior: "smooth" })}>Explore your mix <span>↓</span></button></div><div className="hero-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-sun" /><div className="hero-land land-back" /><div className="hero-land land-front" /><div className="hero-caption">A wider world<br /><span>is only a play away.</span></div><span className="floating-star star-one">✳</span><span className="floating-star star-two">✦</span><span className="floating-star star-three">✧</span></div><div className="hero-index"><span>01</span><i />03</div></section>
          <div className="section-heading" id="video-grid"><div><div className="eyebrow small-eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div><h2>{sectionTitle}</h2></div><button className="view-all" onClick={() => { setActive("For you"); setQuery(""); }}>View all <span>↗</span></button></div>
          <div className="topic-row"><span className="topic-pill selected">✦ &nbsp;All videos</span><span className="topic-pill">· &nbsp;From every corner</span><span className="topic-pill">· &nbsp;A bit of everything</span></div>
          {visible.length ? <div className="video-grid">{visible.map((video, i) => <article className="video-card" key={video.id} onClick={() => setSelected(video)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && setSelected(video)}><div className={"thumbnail " + video.colors}><span className="thumb-art">{video.art}</span><span className="source-chip"><span className={"source-dot " + video.source.toLowerCase()} />{video.source}</span><span className="duration">{video.duration}</span><span className="play-button">▶</span><button className="save-button" aria-label="Save video" onClick={(event) => { event.stopPropagation(); alert("Sign in to save videos."); }}>♡</button></div><div className="card-meta"><div className="creator-avatar">{video.creator.charAt(0)}</div><div className="card-text"><h3>{video.title}</h3><div className="creator-name">{video.creator}</div><div className="video-stats">{video.views} views <span>·</span> {video.age}</div></div><button className="more-button" aria-label="More options">···</button></div><div className="match-row"><span className="match-badge">✦ {Math.min(98, 84 + ((i * 7) % 15))}% for you</span><span className="category-label">{video.category}</span></div></article>)}</div> : <div className="empty-state"><span>⌕</span><h3>No videos found</h3><p>Try another search or choose a different topic.</p><button onClick={() => { setQuery(""); setActive("For you"); }}>Clear filters</button></div>}
          <div className="bottom-note"><span>✦</span> A little curiosity goes a long way. <span className="bottom-link">Keep exploring&nbsp; ↗</span></div>
        </section>
      </div>
      {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="watch-modal" role="dialog" aria-modal="true" aria-label={"Video details: " + selected.title} onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setSelected(null)} aria-label="Close">×</button><div className={"watch-screen " + selected.colors}><span className="watch-art">{selected.art}</span><div className="watch-play">▶</div><span className="watch-source"><span className={"source-dot " + selected.source.toLowerCase()} />Source: {selected.source}</span></div><div className="watch-details"><div><span className="eyebrow small-eyebrow">A VIDEO FOR YOUR {selected.category.toUpperCase()}</span><h2>{selected.title}</h2><p>{selected.creator} &nbsp;·&nbsp; {selected.views} views &nbsp;·&nbsp; {selected.age}</p></div><button className="open-source" onClick={() => alert("Source playback will be connected when platform integrations are added.")}>Watch on {selected.source} <span>↗</span></button></div><div className="related-heading"><h3>You might also like</h3><span>Because you like {selected.tags[0].toLowerCase()}</span></div><div className="related-list">{related.map((video) => <button className="related-item" key={video.id} onClick={() => setSelected(video)}><span className={"related-art " + video.colors}>{video.art}</span><span><strong>{video.title}</strong><small>{video.creator} · {video.source}</small></span><span className="related-arrow">↗</span></button>)}</div></section></div>}
    </main>
  );
}
