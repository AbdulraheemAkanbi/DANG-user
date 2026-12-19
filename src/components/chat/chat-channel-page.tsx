'use client'

import { ChatChannelThreadView } from '@/components/chat/chat-channel-thread-view'
import { decodeChannelKey } from '@/lib/chat/channel-route'

type ChatChannelPageProps = {
  channelKey: string
  tab: 'personal' | 'group'
}

export function ChatChannelPage({ channelKey, tab }: ChatChannelPageProps) {
  const ref = decodeChannelKey(channelKey)
  if (!ref) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-neutral-secondary">
        Conversation not found.
      </div>
    )
  }

  return (
    <ChatChannelThreadView
      channelRef={ref}
      groupRightCircleId={channelKey}
      tab={tab}
    />
  )
}