import { GroupInfoConnected } from '@/components/chat/group-info-connected'

type PageProps = { params: Promise<{ circleId: string }> }

export default async function CircleInfoPage({ params }: PageProps) {
  const { circleId } = await params
  return <GroupInfoConnected channelKey={circleId} />
}