import Link from "next/link";

export default function ImageNotFound() {
  return (
    <main className="media-page media-state">
      <div className="media-state-card">
        <h1>Image not found</h1>
        <p>This image may have been removed or the link may be incorrect.</p>
        <Link className="browse-button" href="/">Create a QR code</Link>
      </div>
    </main>
  );
}
