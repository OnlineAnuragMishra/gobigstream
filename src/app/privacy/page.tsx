export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <article className="legal-card">
        <a className="legal-brand" href="/">StreamBox</a>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">StreamBox discovery preview · December 2026</p>
        <p>This preview lets you search publicly available YouTube videos and play them using YouTube’s embedded player. StreamBox does not download or store copies of YouTube videos.</p>
        <h2>YouTube search</h2>
        <p>After you agree to the notice, the homepage requests public YouTube popular videos, active broadcasts, recent popular #shorts search results, and sample topic feeds for India. When you search, StreamBox sends your search terms to the YouTube Data API through our server. The API returns video titles, channel names, descriptions, publication dates, thumbnails, and video identifiers; where available, it also returns view counts and duration. Feed data is temporarily cached to reduce repeat requests. StreamBox displays returned titles and thumbnails as provided by YouTube.</p>
        <h2>Video playback</h2>
        <p>When you choose a result, the embedded YouTube player loads from YouTube. YouTube may receive information such as your IP address, browser details, and the video you play, and may use cookies or similar technologies according to Google’s policies. StreamBox does not add its own analytics to the embedded player.</p>
        <h2>Your choices and data</h2>
        <p>Your agreement to the YouTube search notice is stored in this browser so you do not need to select it again on each visit. You can withdraw it by unchecking the notice on StreamBox. Search terms are used to retrieve results; this preview does not require a StreamBox account.</p>
        <h2>More information</h2>
        <p>For details about Google’s handling of information, read the <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google Privacy Policy</a>. YouTube API use is also subject to the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms of Service</a>. StreamBox’s <a href="/terms">Terms</a> explain the current preview limits.</p>
        <p>StreamBox is an early preview. Contact information and user accounts are not yet available in this prototype.</p>
      </article>
    </main>
  );
}
