import { GroupInfoPageView } from "@/components/chat/chat-subpages";

type PageProps = { params: Promise<{ circleId: string }> };

export default async function CircleInfoPage({ params }: PageProps) {
  const { circleId } = await params;
  return <GroupInfoPageView circleId={circleId} />;
}