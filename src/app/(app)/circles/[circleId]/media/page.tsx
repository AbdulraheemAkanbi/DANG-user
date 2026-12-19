import { SharedMediaView } from "@/components/chat/chat-subpages";

type PageProps = { params: Promise<{ circleId: string }> };

export default async function CircleMediaPage({ params }: PageProps) {
  const { circleId } = await params;
  return <SharedMediaView circleId={circleId} />;
}