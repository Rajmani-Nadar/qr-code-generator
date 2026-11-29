# QRForge

A free, responsive QR code generator built with Next.js, React, TypeScript, and Tailwind CSS. QR codes are generated in the browser; content is not sent to a QR service or stored by the app.

## Features

- Create QR codes for URLs, text, email, phone, WhatsApp, Wi-Fi, and vCards.
- Create public Image and Video QR codes with hosted, responsive viewing pages.
- Customize foreground/background colors, output size, quiet zone, and error correction.
- Download high-resolution PNG or vector SVG; copy the QR image or encoded content where supported.
- No account, database, QR API, or generation limits.

## Run locally

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Image and video hosting

Media files are uploaded directly from the browser to Cloudinary using a short-lived,
server-generated signature. API secrets stay on the server. Cloudinary stores the
public media and QRForge stores no media database; the media ID maps to a Cloudinary
asset when `/view/[id]` or `/watch/[id]` is opened.

1. Copy `.env.example` to `.env.local` and set the credentials from your existing
   Cloudinary account. You can use the standard `CLOUDINARY_URL` connection string
   or set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
   individually. Never expose these as `NEXT_PUBLIC_` variables.
2. Set `APP_URL` to the public HTTPS URL of your deployed QRForge app. For local
   development it defaults to `http://localhost:3000`.

Images are limited to 10 MB (PNG, JPG/JPEG, WEBP); videos are limited to 90 MB
(MP4, WEBM). Upload signatures are issued only for same-origin requests and are
rate-limited per IP. QRForge has no account system, so uploaded media and its
viewing page are public to anyone who has the link. Avoid uploading private files.
The in-memory rate limit is best-effort on serverless deployments; use your hosting
provider's rate-limiting/WAF feature for stronger abuse protection.

The browser and signature endpoint both check the selected file's declared size.
Because uploads go directly from the browser to Cloudinary (so large videos don't
hit application-server request limits), Cloudinary does not receive a trusted size
limit from QRForge; a determined client can bypass the UI's 10/90 MB caps, up to
Cloudinary's own 100 MB single-request upload limit. Treat the app limits as UX
validation, not a hard storage quota.

## Deploy to Vercel

Import this folder into Vercel, or connect its Git repository in the Vercel dashboard. The default Next.js build settings work; no custom database or QR-generation API is needed.

To enable Image and Video QR codes in production, add the Cloudinary configuration
and `APP_URL` above to the project's server-side environment variables. The storage
credentials must not use a `NEXT_PUBLIC_` prefix.

## Project structure

```text
src/
  app/
    icon.svg
    page.tsx
    layout.tsx
    globals.css
    api/media/signature/route.ts
    view/[id]/page.tsx
    watch/[id]/page.tsx
    privacy/page.tsx
    terms/page.tsx
  components/
    QRGenerator.tsx
    MediaUploadField.tsx
    MediaViewer.tsx
  lib/
    qr.ts
    cloudinary.ts
    media.ts
  types/
    qr.ts
```
