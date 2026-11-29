import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Free QR Code Generator — Create Unlimited QR Codes",
  description:
    "Create QR codes for links, text, images, and videos. Customize and download in seconds. No signup required.",
  openGraph: {
    title: "Free QR Code Generator — QRForge",
    description:
      "Create QR codes for links, text, images, and videos. Customize and download in seconds. No signup required.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
