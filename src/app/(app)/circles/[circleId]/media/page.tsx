import { SharedMediaConnected } from '@/components/chat/shared-media-connected'

type PageProps = { params: Promise<{ circleId: string }> }

export default async function CircleMediaPage({ params }: PageProps) {
  const { circleId } = await params
  return <SharedMediaConnected channelKey={circleId} />
}