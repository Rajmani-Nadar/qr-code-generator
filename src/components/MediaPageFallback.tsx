export default function MediaPageFallback({ message }: { message: string }) {
  return (
    <main className="media-page media-state">
      <div className="media-state-card">
        <span className="media-loading-mark" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </main>
  );
}
