'use client'

import * as React from 'react'

import { useChatChannels } from '@/components/chat/use-chat-channels'
import { MessagesShell } from '@/components/chat/messages-shell'
import { circleThreadPath } from '@/lib/chat/channel-route'
import { Loader2 } from 'lucide-react'

export default function CirclesInboxPage() {
  const { channels, loading } = useChatChannels('group')
  const first = channels[0]

  React.useEffect(() => {
    if (!loading && first?.id) {
      window.location.replace(
        circleThreadPath({ type: first.type, id: first.id }),
      )
    }
  }, [first, loading])

  return (
    <MessagesShell tab="group">
      <div className="flex flex-1 items-center justify-center text-sm text-neutral-secondary">
        {loading ? (
          <Loader2 className="size-8 animate-spin text-primary-500" />
        ) : (
          'No group chats yet.'
        )}
      </div>
    </MessagesShell>
  )
}