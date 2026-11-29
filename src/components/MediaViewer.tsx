import Link from "next/link";
import type { CloudinaryAsset } from "@/lib/cloudinary";

export default function MediaViewer({ media }: { media: CloudinaryAsset }) {
  const title = media.title || media.fileName || (media.kind === "image" ? "Shared image" : "Shared video");

  return (
    <main className="media-page">
      <header className="media-header">
        <Link className="brand" href="/" aria-label="QRForge home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>QR<span className="brand-accent">Forge</span></span>
        </Link>
      </header>
      <article className="media-card">
        <div className="media-viewer">
          {media.kind === "image" ? (
            // The Cloudinary URL is validated as HTTPS on the server.
            // eslint-disable-next-line @next/next/no-img-element
            <img className="media-image" src={media.url} alt={title} />
          ) : (
            <video
              className="media-video"
              src={media.url}
              controls
              playsInline
              preload="metadata"
              aria-label={title}
            >
              Your browser does not support HTML video.
            </video>
          )}
        </div>
        <div className="media-caption">
          <p className="section-kicker">{media.kind === "image" ? "SHARED IMAGE" : "SHARED VIDEO"}</p>
          <h1>{title}</h1>
          {media.description && <p>{media.description}</p>}
        </div>
      </article>
      <footer className="media-footer">Shared with QRForge</footer>
    </main>
  );
}
