"use client";

export default function MediaPageError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <main className="media-page media-state">
      <div className="media-state-card" role="alert">
        <h1>We couldn&apos;t load this media</h1>
        <p>Please check your connection and try again.</p>
        <button className="browse-button" type="button" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
