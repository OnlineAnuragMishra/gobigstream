"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type Video = {
  id: number;
  title: string;
  creator: string;
  category: string;
  duration: string;
  viewers: string;
  color: string;
  art: string;
};

const streams: Video[] = [
  { id: 1, title: "Midnight Drift — Tokyo After Dark", creator: "NeonRacer", category: "RETRO GAMING", duration: "LIVE", viewers: "24.8K", color: "thumb-cyan", art: "🏎️" },
  { id: 2, title: "Building worlds in real time", creator: "pixelgarden", category: "CREATIVE", duration: "LIVE", viewers: "18.2K", color: "thumb-pink", art: "🌆" },
  { id: 3, title: "The long way through the canyon", creator: "WanderWest", category: "ADVENTURE", duration: "LIVE", viewers: "12.6K", color: "thumb-sand", art: "🏜️" },
  { id: 4, title: "Deep space, no fast travel", creator: "OrbitArcade", category: "GAMES", duration: "LIVE", viewers: "9.4K", color: "thumb-blue", art: "🚀" },
  { id: 5, title: "Late night at the arcade", creator: "cassettekid", category: "RETRO BOX", duration: "LIVE", viewers: "8.1K", color: "thumb-violet", art: "🕹️" },
  { id: 6, title: "A city built from light", creator: "softsignal", category: "SYNTHWAVE", duration: "LIVE", viewers: "6.7K", color: "thumb-teal", art: "🌃" },
];

const clips: Video[] = [
  { id: 7, title: "One last run", creator: "NeonRacer", category: "CLIP", duration: "0:42", viewers: "1.2M", color: "thumb-cyan", art: "🏁" },
  { id: 8, title: "The perfect combo", creator: "MikaPlays", category: "CLIP", duration: "0:28", viewers: "842K", color: "thumb-pink", art: "⚡" },
  { id: 9, title: "Found the hidden level", creator: "pixelgarden", category: "CLIP", duration: "0:54", viewers: "716K", color: "thumb-violet", art: "🗝️" },
  { id: 10, title: "That was way too close", creator: "WanderWest", category: "CLIP", duration: "0:36", viewers: "509K", color: "thumb-sand", art: "😅" },
  { id: 11, title: "Synths at sunrise", creator: "softsignal", category: "CLIP", duration: "0:49", viewers: "388K", color: "thumb-teal", art: "🎹" },
];

const chatSeed = [
  ["Combana", "Got chum here", "rose"],
  ["Nickexprads", "Weah, cashing on the mail.", "blue"],
  ["Oro Matila", "Enjoy it! 😂", "pink"],
  ["MaonjBriland", "What's so chat with tight?", "violet"],
  ["Reight datessay", "Strictly from merces 😂", "green"],
  ["vnyling", "Great smen men!", "blue"],
  ["Johnheinn", "Yeas! 🥰🐱", "pink"],
  ["DannisCbung", "Lake great see 🙈", "green"],
  ["Sanan Iose", "What: great for free...", "gold"],
  ["Kummers", "Love a stamol emote!", "blue"],
];

const navItems = [
  { label: "Home", icon: "⌂" },
  { label: "Live Streams", icon: "◉" },
  { label: "Clips", icon: "♨" },
  { label: "Retro Box", icon: "▱" },
  { label: "Categories", icon: "▤" },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeNav, setActiveNav] = useState("Home");
  const [chatMessage, setChatMessage] = useState("");
  const [chat, setChat] = useState(chatSeed);
  const [chatOpen, setChatOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const allVideos = useMemo(() => [...streams, ...clips], []);
  const matches = allVideos.filter((video) => [video.title, video.creator, video.category].join(" ").toLowerCase().includes(query.toLowerCase()));

  function sendChat(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = chatMessage.trim();
    if (!message) return;
    setChat((current) => [...current, ["Guest", message, "pink"]].slice(-12));
    setChatMessage("");
  }

  return (
    <main className="streambox-page">
      <header className="topbar">
        <a className="brand" href="#" aria-label="StreamBox home">
          <span className="brand-frame"><Image className="brand-logo" src="/streambox-logo.webp" alt="StreamBox" width={140} height={126} priority /></span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          {navItems.map((item) => <button key={item.label} className={activeNav === item.label ? "nav-link active" : "nav-link"} onClick={() => setActiveNav(item.label)}>{item.label}</button>)}
        </nav>
        <label className="top-search">
          <span>⌕</span>
          <input aria-label="Search videos, creators, live streams" placeholder="Search videos, creators, live streams..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="top-actions">
          <button className="go-live" onClick={() => window.alert("Broadcast tools are coming soon.")}><span />GO LIVE</button>
          <button className={notificationsOpen ? "icon-button selected" : "icon-button"} aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}>♧</button>
          <button className="profile-button" aria-label="Guest account">G</button>
        </div>
        {notificationsOpen && <div className="notification-popover"><strong>You’re all caught up</strong><span>Live alerts from creators you follow will appear here.</span></div>}
      </header>

      <aside className="side-rail" aria-label="Quick navigation">
        {[
          ["⌂", "Home"], ["◉", "Live Streams"], ["♨", "Trending"], ["▱", "Library"], ["▤", "Playlists"], ["◷", "History"], ["♡", "Saved"],
        ].map(([icon, label]) => <button key={label} aria-label={label} title={label} className={label === "Home" ? "rail-button rail-active" : "rail-button"} onClick={() => setActiveNav(label)}>{icon}</button>)}
      </aside>

      <div className="main-content">
        <section className={chatOpen ? "feature-layout" : "feature-layout chat-collapsed"}>
          <article className="featured-stream">
            <div className="hero-art">
              <div className="hero-window"><span>NEON DISTRICT · 01:42 AM</span><i>◈</i></div>
              <div className="hero-monitor"><div className="monitor-scene"><span className="city-sun" /><span className="city-lines" /><span className="racer">🏎️</span></div><div className="monitor-stand" /></div>
              <div className="hero-desk" />
              <div className="hero-person"><span>🎧</span><b /></div>
              <div className="hero-speaker"><i /><i /><i /></div>
              <div className="live-pill"><span /> LIVE <i />54.2K watching</div>
              <div className="reaction-row"><span>😍 2</span><span>❤️ 7</span><span>😭 10</span><span>👍 1</span></div>
              <div className="player-controls">
                <div className="progress-line"><span /></div>
                <div className="controls-left"><b>▶</b><b>»</b><b>◖))</b><span>0:00 / 13:44</span></div>
                <div className="controls-right"><b>◖))</b><b>⚙</b><b>▣</b><b>⛶</b></div>
              </div>
            </div>
            <div className="feature-info">
              <div className="creator-ring"><span>SB</span><i>✓</i></div>
              <div className="feature-copy"><h1>StreamBraddox: Breathline and freedom Sigon Fase Time</h1><div className="tag-row"><span>RETRO GAMING</span><span>SYNTHWAVE LIVE</span><span>CHILL</span></div></div>
              <button className={saved ? "save-feature saved" : "save-feature"} aria-label={saved ? "Remove from saved" : "Save stream"} onClick={() => setSaved(!saved)}>{saved ? "♥" : "♡"}</button>
              {!chatOpen && <button className="reopen-chat" onClick={() => setChatOpen(true)}>Open live chat</button>}
            </div>
          </article>

          {chatOpen && <aside className="chat-panel">
            <div className="chat-header"><h2>Interactive Live Chat</h2><button aria-label="Close chat" onClick={() => setChatOpen(false)}>×</button></div>
            <div className="chat-messages" aria-live="polite">
              {chat.map(([name, message, tone], index) => <div className="chat-message" key={name + index}><span className={"chat-avatar avatar-" + (index % 5)}>{name.charAt(0)}</span><p><b className={"name-" + tone}>{name}:</b> {message}</p></div>)}
            </div>
            <form className="chat-input" onSubmit={sendChat}><input placeholder="Type a message..." aria-label="Type a chat message" value={chatMessage} onChange={(event) => setChatMessage(event.target.value)} /><button aria-label="Send chat message">➤</button></form>
          </aside>}
        </section>

        <section className="content-section trending-section">
          <div className="section-title"><h2>Live Now / Trending</h2><button onClick={() => setActiveNav("Live Streams")}>See all</button></div>
          <div className="stream-strip">
            {(query ? matches.filter((video) => video.duration === "LIVE") : streams).map((video, index) => <button className="stream-tile" key={video.id} onClick={() => setActiveNav("Live Streams")}><span className={"tile-art " + video.color}><i>{video.art}</i><em>▶</em><b><span /> {video.viewers} watching</b><small>{video.duration === "LIVE" ? "LIVE" : video.duration}</small></span><span className="tile-title"><b>{video.title}</b><small>{video.creator}</small></span></button>)}
            {query && matches.filter((video) => video.duration === "LIVE").length === 0 && <p className="no-results">No live streams match “{query}”.</p>}
          </div>
        </section>

        <div className="lower-grid">
          <section className="content-section clips-section">
            <div className="section-title"><h2>StreamBox Clips / Shortbox</h2><button onClick={() => setActiveNav("Clips")}>See all</button></div>
            <div className="clip-strip">{clips.map((clip) => <button className="clip-card" key={clip.id}><span className={"clip-art " + clip.color}><i>{clip.art}</i><b>{clip.viewers} views</b><em>{clip.duration}</em></span><strong>{clip.title}</strong><small>{clip.creator}</small></button>)}</div>
          </section>
          <section className="content-section library-section">
            <div className="section-title"><h2>Pick Up Where You Left Off</h2><button onClick={() => setActiveNav("Library")}>See all</button></div>
            <div className="library-grid">
              <button className="library-card" onClick={() => setActiveNav("History")}><span className="library-symbol">◷</span><b>History</b><small>Recently watched videos, all in one place.</small><i><span style={{ width: "76%" }} /></i></button>
              <button className="library-card" onClick={() => setActiveNav("Saved")}><span className="library-symbol">♡</span><b>Saved</b><small>Videos you want to come back to...</small><i><span style={{ width: "72%" }} /></i></button>
              <button className="library-card" onClick={() => setActiveNav("Playlists")}><span className="library-symbol">☷</span><b>Custom Playlists</b><small>Collections for whatever you’re into...</small><i><span style={{ width: "64%" }} /></i></button>
            </div>
          </section>
        </div>
      </div>
      <button className="floating-spark" aria-label="Discover something new" onClick={() => setQuery("")}>✦</button>
    </main>
  );
}
