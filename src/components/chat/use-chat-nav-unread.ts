'use client'

import * as React from 'react'

import { useChatChannels } from '@/components/chat/use-chat-channels'
import { channelUnread } from '@/lib/chat/channel-display'

/** Personal DM unread total for main nav badge (matches Chat → Personal tab). */
export function useChatNavUnread(): number {
  const { channels } = useChatChannels('personal')

  return React.useMemo(
    () => channels.reduce((n, c) => n + channelUnread(c), 0),
    [channels],
  )
}