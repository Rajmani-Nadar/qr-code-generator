"use client";

import MediaPageError from "@/components/MediaPageError";

export default function VideoError({ reset }: { reset: () => void }) {
  return <MediaPageError reset={reset} />;
}
