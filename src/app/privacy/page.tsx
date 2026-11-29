import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <Link href="/">← Back to QRForge</Link>
      <h1>Privacy</h1>
      <p>Last updated October 2026</p>
      <p>
        QRForge creates QR codes in your browser. The content you enter is not
        sent to our servers, stored by us, or shared with a QR-generation
        service, except when you choose to upload an image or video.
      </p>
      <h2>Information and storage</h2>
      <p>
        QRForge does not require an account or ask for personal information.
        When you upload media to create an Image or Video QR code, the file and
        optional title or description are sent to Cloudinary for hosting. The
        resulting media page and hosted file are publicly accessible to anyone
        with the link. Do not upload private or sensitive content. QRForge does
        not store media files on its own servers.
      </p>
      <h2>Questions</h2>
      <p>
        Your browser may keep a downloaded file or clipboard item only when you
        choose those actions. There are no analytics or advertising trackers
        in the app.
      </p>
    </main>
  );
}
