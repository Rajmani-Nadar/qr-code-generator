import "server-only";

import { createHash } from "node:crypto";
import type { MediaKind } from "@/lib/media";

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export type CloudinaryAsset = {
  kind: MediaKind;
  url: string;
  title: string;
  description: string;
  fileName: string;
};

export function getCloudinaryConfig(): CloudinaryConfig {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  if (cloudinaryUrl) {
    try {
      const parsed = new URL(cloudinaryUrl);
      const cloudName = parsed.hostname;
      const apiKey = decodeURIComponent(parsed.username);
      const apiSecret = decodeURIComponent(parsed.password);
      if (
        parsed.protocol !== "cloudinary:" ||
        !/^[a-zA-Z0-9_-]+$/.test(cloudName) ||
        !apiKey ||
        !apiSecret
      ) {
        throw new Error();
      }
      return { cloudName, apiKey, apiSecret };
    } catch {
      throw new Error("CLOUDINARY_URL is not a valid Cloudinary connection URL.");
    }
  }

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      "Media uploads are not configured. Set CLOUDINARY_URL or the Cloudinary environment variables and restart the app.",
    );
  }
  return {
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY,
    apiSecret: CLOUDINARY_API_SECRET,
  };
}

export function createUploadSignature(
  params: Record<string, string>,
  apiSecret: string,
) {
  const signingString = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(`${signingString}${apiSecret}`)
    .digest("hex");
}

export async function getCloudinaryAsset(
  kind: MediaKind,
  id: string,
): Promise<CloudinaryAsset | null> {
  if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id)) {
    return null;
  }

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const resourceType = kind === "image" ? "image" : "video";
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/resources/${resourceType}/upload/qrforge-${id}`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
      },
      cache: "no-store",
    },
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Cloudinary could not retrieve this ${kind}.`);
  }

  const asset = (await response.json()) as {
    secure_url?: unknown;
    format?: unknown;
    original_filename?: unknown;
    context?: { custom?: Record<string, unknown> };
  };
  const allowedFormats =
    kind === "image" ? ["png", "jpg", "jpeg", "webp"] : ["mp4", "webm"];
  if (
    typeof asset.secure_url !== "string" ||
    !asset.secure_url.startsWith("https://") ||
    typeof asset.format !== "string" ||
    !allowedFormats.includes(asset.format.toLowerCase())
  ) {
    return null;
  }

  const title = asset.context?.custom?.alt;
  const description = asset.context?.custom?.caption;
  return {
    kind,
    url: asset.secure_url,
    title: typeof title === "string" ? title : "",
    description: typeof description === "string" ? description : "",
    fileName:
      typeof asset.original_filename === "string" ? asset.original_filename : "",
  };
}
