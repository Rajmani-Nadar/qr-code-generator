import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createUploadSignature,
  getCloudinaryConfig,
} from "@/lib/cloudinary";
import { validateMediaFile, type MediaKind } from "@/lib/media";

type SignatureRequest = {
  kind?: unknown;
  fileName?: unknown;
  fileType?: unknown;
  fileSize?: unknown;
  title?: unknown;
  description?: unknown;
};

const requestsByAddress = new Map<string, number[]>();
const maxRequestsPerHour = 15;
const maxTitleLength = 120;
const maxDescriptionLength = 1000;

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f|=]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function getAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host;
    const requestHost =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    const configuredHost = process.env.APP_URL
      ? new URL(process.env.APP_URL).host
      : "";
    return originHost === requestHost || originHost === configuredHost;
  } catch {
    return false;
  }
}

function isRateLimited(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const address = forwardedFor?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recentRequests = (requestsByAddress.get(address) ?? []).filter(
    (timestamp) => now - timestamp < 60 * 60 * 1000,
  );
  if (recentRequests.length >= maxRequestsPerHour) {
    requestsByAddress.set(address, recentRequests);
    return true;
  }
  recentRequests.push(now);
  requestsByAddress.set(address, recentRequests);
  if (requestsByAddress.size > 1000) {
    for (const [key, timestamps] of requestsByAddress) {
      if (!timestamps.some((timestamp) => now - timestamp < 60 * 60 * 1000)) {
        requestsByAddress.delete(key);
      }
    }
  }
  return false;
}

function getPublicBaseUrl(request: Request) {
  const configuredUrl =
    process.env.APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  const baseUrl = configuredUrl || request.headers.get("origin");
  if (!baseUrl) throw new Error("Set APP_URL to your public QRForge URL.");
  const url = new URL(baseUrl);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    (process.env.NODE_ENV === "production" && url.protocol !== "https:")
  ) {
    throw new Error("APP_URL must be a public HTTPS URL in production.");
  }
  return url.origin;
}

export async function POST(request: Request) {
  if (!getAllowedOrigin(request)) {
    return NextResponse.json({ error: "This upload request is not allowed." }, { status: 403 });
  }
  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: "Too many upload attempts. Please try again later." },
      { status: 429 },
    );
  }

  let input: SignatureRequest;
  try {
    input = (await request.json()) as SignatureRequest;
  } catch {
    return NextResponse.json({ error: "The upload request is invalid." }, { status: 400 });
  }

  if (input.kind !== "image" && input.kind !== "video") {
    return NextResponse.json({ error: "Choose an image or video upload." }, { status: 400 });
  }
  const kind: MediaKind = input.kind;
  if (
    typeof input.fileName !== "string" ||
    input.fileName.length > 255 ||
    typeof input.fileType !== "string" ||
    typeof input.fileSize !== "number" ||
    !Number.isSafeInteger(input.fileSize)
  ) {
    return NextResponse.json({ error: "The selected file details are invalid." }, { status: 400 });
  }
  const fileError = validateMediaFile(kind, {
    name: input.fileName,
    type: input.fileType,
    size: input.fileSize,
  });
  if (fileError) {
    return NextResponse.json({ error: fileError }, { status: 400 });
  }

  try {
    const config = getCloudinaryConfig();
    const title = cleanText(input.title, maxTitleLength);
    const description =
      kind === "video" ? cleanText(input.description, maxDescriptionLength) : "";
    const contextParts = [
      title ? `alt=${title}` : "",
      description ? `caption=${description}` : "",
    ].filter(Boolean);
    const context = contextParts.join("|");
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const publicId = `qrforge-${randomUUID()}`;
    const allowedFormats =
      kind === "image" ? "png,jpg,jpeg,webp" : "mp4,webm";
    const params: Record<string, string> = {
      allowed_formats: allowedFormats,
      overwrite: "false",
      public_id: publicId,
      timestamp,
      ...(context ? { context } : {}),
    };
    const baseUrl = getPublicBaseUrl(request);

    return NextResponse.json(
      {
        apiKey: config.apiKey,
        allowedFormats,
        cloudName: config.cloudName,
        context,
        mediaUrl: `${baseUrl}/${kind === "image" ? "view" : "watch"}/${publicId.slice("qrforge-".length)}`,
        publicId,
        resourceType: kind,
        signature: createUploadSignature(params, config.apiSecret),
        timestamp,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Media uploads are temporarily unavailable.",
      },
      { status: 503 },
    );
  }
}
