export type MediaKind = "image" | "video";

export const mediaLimits: Record<MediaKind, number> = {
  image: 10 * 1024 * 1024,
  video: 90 * 1024 * 1024,
};

const supportedFormats: Record<MediaKind, Record<string, string[]>> = {
  image: {
    "image/png": [".png"],
    "image/jpeg": [".jpg", ".jpeg"],
    "image/webp": [".webp"],
  },
  video: {
    "video/mp4": [".mp4"],
    "video/webm": [".webm"],
  },
};

export function validateMediaFile(
  kind: MediaKind,
  file: Pick<File, "name" | "type" | "size">,
) {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  const expectedExtensions = supportedFormats[kind][file.type];
  const matchesExtension = expectedExtensions?.includes(extension);
  const matchesUnknownMime = !file.type &&
    Object.values(supportedFormats[kind]).some((extensions) =>
      extensions.includes(extension),
    );

  if (!matchesExtension && !matchesUnknownMime) {
    return kind === "image"
      ? "Choose a PNG, JPG, JPEG, or WEBP image."
      : "Choose an MP4 or WEBM video.";
  }
  if (file.size <= 0) return "This file is empty. Choose another file.";
  if (file.size > mediaLimits[kind]) {
    return `Choose a ${kind} no larger than ${formatFileSize(mediaLimits[kind])}.`;
  }
  return "";
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
