'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import type { Channel } from 'stream-chat'

import {
  useJoinChatCallMutation,
  useStartChatCallMutation,
} from '@/app/(app)/chat/api-requests'
import { ChatComposer } from '@/components/chat/chat-composer'
import { ChatMessageItem } from '@/components/chat/chat-message-item'
import {
  ChatGroupHeader,
  ChatPersonalHeader,
} from '@/components/chat/chat-thread-header'
import { useChatStream } from '@/components/chat/chat-stream-provider'
import { EmptyState } from '@/components/ui/empty-state'
import { getApiClient } from '@/hooks/use-request'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  extractSingleDangLink,
  fetchDangLinkPreview,
} from '@/lib/chat/dang-link-preview'
import {
  channelAvatarMeta,
  channelDisplaySubtitle,
  channelDisplayTitle,
  channelIsDm,
  channelIsInnerCircle,
} from '@/lib/chat/channel-display'
import {
  chatCallPath,
  chatInfoPath,
  type ChatChannelRef,
} from '@/lib/chat/channel-route'
import type { ChatMessage, GroupThread, PersonalThread } from '@/lib/chat-data'
import { personalDmTightWithPrevious } from '@/lib/chat/personal-dm-stack'
import { mapChannelMessages } from '@/lib/chat/stream-message-map'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type ChatChannelThreadViewProps = {
  channelRef: ChatChannelRef
  groupRightCircleId?: string
  tab?: 'personal' | 'group'
}

export function ChatChannelThreadView({
  channelRef,
  groupRightCircleId,
  tab = 'personal',
}: ChatChannelThreadViewProps) {
  const router = useRouter()
  const { client, userId } = useChatStream()
  const [channel, setChannel] = React.useState<Channel | null>(null)
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [loading, setLoading] = React.useState(true)
  const [linkError, setLinkError] = React.useState(false)

  const startCall = useStartChatCallMutation()
  const joinCall = useJoinChatCallMutation()

  React.useEffect(() => {
    if (!client) return undefined
    let cancelled = false
    setLoading(true)

    const ch = client.channel(channelRef.type, channelRef.id)
    ch.watch()
      .then(() => {
        if (cancelled) return
        setChannel(ch)
        setLoading(false)
        if (userId) {
          setMessages(
            mapChannelMessages(
              ch.messagePaginator.items ?? [],
              userId,
              ch,
            ),
          )
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })

    const onMessage = () => {
      if (userId) {
        setMessages(
          mapChannelMessages(
            ch.messagePaginator.items ?? [],
            userId,
            ch,
          ),
        )
      }
    }
    ch.on('message.new', onMessage)
    ch.on('message.updated', onMessage)
    ch.on('message.read', onMessage)

    return () => {
      cancelled = true
      ch.off('message.new', onMessage)
      ch.off('message.updated', onMessage)
      ch.off('message.read', onMessage)
      ch.stopWatching().catch(() => {})
    }
  }, [client, channelRef.id, channelRef.type, userId])

  const isGroup = channel ? !channelIsDm(channel) || channelIsInnerCircle(channel) : false

  const personalThread: PersonalThread | null = React.useMemo(() => {
    if (!channel || !userId || isGroup) return null
    const meta = channelAvatarMeta(channel, userId)
    return {
      id: channelRef.id,
      name: channelDisplayTitle(channel),
      handle: channelDisplaySubtitle(channel, userId),
      initials: meta.initials,
      color: meta.color,
      avatarUrl: meta.imageUrl,
      preview: '',
      time: '',
      online: meta.online,
    }
  }, [channel, channelRef.id, isGroup, userId])

  const groupThread: GroupThread | null = React.useMemo(() => {
    if (!channel || !isGroup) return null
    const count = Object.keys(channel.state.members).length
    return {
      id: groupRightCircleId || channelRef.id,
      name: channelDisplayTitle(channel),
      preview: '',
      time: '',
      memberCount: count,
      activeCount: count,
      private: true,
      tagline: '',
    }
  }, [channel, channelRef.id, groupRightCircleId, isGroup])

  const beginCall = React.useCallback(
    async (mode: 'audio' | 'video') => {
      const channelId = channelRef.id
      try {
        let creds = await startCall.mutateAsync(channelId)
        if (!creds.roomUrl) {
          creds = await joinCall.mutateAsync(channelId)
        }
        if (!creds.roomUrl) {
          toast.error('Could not start call')
          return
        }
        router.push(chatCallPath(channelRef, mode))
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Call failed'))
      }
    },
    [channelRef, joinCall, router, startCall],
  )

  const onSend = React.useCallback(
    async (text: string) => {
      if (!channel) return
      const trimmed = text.trim()
      if (!trimmed) return
      setLinkError(false)
      try {
        const parsed = extractSingleDangLink(trimmed)
        let dang_link_preview
        if (parsed) {
          dang_link_preview = await fetchDangLinkPreview(getApiClient(), parsed)
        }
        await channel.sendMessage({
          message: {
            text: trimmed,
            ...(dang_link_preview ? { dang_link_preview } : {}),
          },
        })
      } catch (err) {
        const msg = getApiErrorMessage(err, 'Message not sent')
        if (/link/i.test(msg)) setLinkError(true)
        else toast.error(msg)
      }
    },
    [channel],
  )

  if (!loading && !channel) {
    return (
      <EmptyState
        compact
        icon={Loader2}
        title="Chat not found"
        description="This conversation may have been removed."
      />
    )
  }

  const inboxHref = tab === 'group' ? '/circles' : '/chat'

  return (
    <>
      <Link
        href={inboxHref}
        className="flex items-center gap-2 border-b border-neutral-border px-4 py-2.5 text-sm font-semibold text-neutral-dark md:hidden"
      >
        <ArrowLeft className="size-4" />
        Messages
      </Link>
      {personalThread ? (
        <ChatPersonalHeader
          thread={personalThread}
          infoHref={chatInfoPath(channelRef)}
          onAudioCall={() => beginCall('audio')}
          onVideoCall={() => beginCall('video')}
        />
      ) : null}
      {groupThread ? (
        <ChatGroupHeader
          thread={groupThread}
          onAudioCall={() => beginCall('audio')}
          onVideoCall={() => beginCall('video')}
        />
      ) : null}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <ul
          className={cn(
            'flex flex-1 flex-col overflow-y-auto px-4 py-4',
            loading && messages.length === 0 && 'opacity-40',
          )}
        >
          {messages.map((m, i) => (
            <li
              key={m.id}
              className={cn(
                i > 0
                && (isGroup
                  ? 'mt-4'
                  : personalDmTightWithPrevious(messages[i - 1], m)
                    ? 'mt-1.5'
                    : 'mt-4'),
              )}
            >
              <ChatMessageItem
                message={m}
                layout={isGroup ? 'group' : 'personal'}
              />
            </li>
          ))}
        </ul>
        {loading ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Loader2 className="size-7 animate-spin text-primary-500" />
          </div>
        ) : null}
      </div>
      <ChatComposer
        mode={isGroup ? 'group' : 'personal'}
        linkError={linkError}
        onSend={channel && !loading ? onSend : undefined}
      />
    </>
  )
}