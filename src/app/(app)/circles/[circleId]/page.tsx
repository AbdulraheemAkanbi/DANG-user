import { ChatChannelPage } from '@/components/chat/chat-channel-page'

type PageProps = { params: Promise<{ circleId: string }> }

export default async function CircleThreadPage({ params }: PageProps) {
  const { circleId: channelKey } = await params
  return <ChatChannelPage channelKey={channelKey} tab="group" />
}