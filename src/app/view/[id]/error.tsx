"use client";

import MediaPageError from "@/components/MediaPageError";

export default function ImageError({ reset }: { reset: () => void }) {
  return <MediaPageError reset={reset} />;
}
