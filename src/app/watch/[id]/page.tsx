import { notFound } from "next/navigation";
import MediaViewer from "@/components/MediaViewer";
import { getCloudinaryAsset } from "@/lib/cloudinary";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const media = await getCloudinaryAsset("video", id);
  if (!media) notFound();
  return <MediaViewer media={media} />;
}
