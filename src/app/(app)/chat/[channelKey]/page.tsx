import { ChatChannelPage } from '@/components/chat/chat-channel-page'

type PageProps = { params: Promise<{ channelKey: string }> }

export default async function ChatThreadPage({ params }: PageProps) {
  const { channelKey } = await params
  return <ChatChannelPage channelKey={channelKey} tab="personal" />
}