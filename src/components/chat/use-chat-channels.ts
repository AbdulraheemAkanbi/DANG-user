'use client'

import * as React from 'react'
import type { Channel } from 'stream-chat'

import { useChatStream } from '@/components/chat/chat-stream-provider'
import {
  channelIsDm,
  channelIsInnerCircle,
} from '@/lib/chat/channel-display'
import type { MessagesTab } from '@/lib/chat-data'

export function useChatChannels(tab: MessagesTab) {
  const { client, userId } = useChatStream()
  const [channels, setChannels] = React.useState<Channel[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!client || !userId) {
      setChannels([])
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)

    const filter_conditions = {
      type: 'messaging' as const,
      members: { $in: [userId] },
    }
    const sort = [{ field: 'last_message_at', direction: -1 }]

    client
      .queryChannelsAndHydrate({
        filter_conditions,
        sort,
        limit: 30,
        watch: true,
        state: true,
      })
      .then((list: Channel[]) => {
        if (!cancelled) {
          setChannels(list)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setChannels([])
          setLoading(false)
        }
      })

    const onEvent = () => {
      client
        .queryChannelsAndHydrate({ filter_conditions, sort, limit: 30 })
        .then((list: Channel[]) => {
          if (!cancelled) setChannels(list)
        })
        .catch(() => {})
    }

    client.on('message.new', onEvent)
    client.on('notification.message_new', onEvent)
    client.on('channel.updated', onEvent)

    return () => {
      cancelled = true
      client.off('message.new', onEvent)
      client.off('notification.message_new', onEvent)
      client.off('channel.updated', onEvent)
    }
  }, [client, userId])

  const filtered = React.useMemo(() => {
    return channels.filter((channel) => {
      const inner = channelIsInnerCircle(channel)
      const dm = channelIsDm(channel)
      if (tab === 'personal') return dm && !inner
      return inner || !dm
    })
  }, [channels, tab])

  return { channels: filtered, loading, allChannels: channels }
}