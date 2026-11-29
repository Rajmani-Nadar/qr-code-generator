import Link from "next/link";

export default function VideoNotFound() {
  return (
    <main className="media-page media-state">
      <div className="media-state-card">
        <h1>Video not found</h1>
        <p>This video may have been removed or the link may be incorrect.</p>
        <Link className="browse-button" href="/">Create a QR code</Link>
      </div>
    </main>
  );
}
