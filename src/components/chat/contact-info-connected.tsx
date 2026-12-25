'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ChevronRight,
  Flag,
  ImageIcon,
  Phone,
  Search,
  User,
  Users,
  Video,
  VolumeX,
} from 'lucide-react'

import {
  useJoinChatCallMutation,
  useStartChatCallMutation,
} from '@/app/(app)/chat/api-requests'
import { useUserGroupsInCommonQuery } from '@/app/(app)/profile/api-requests/relationships'
import { useChatStream } from '@/components/chat/chat-stream-provider'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  channelAvatarMeta,
  channelDisplaySubtitle,
  channelDisplayTitle,
} from '@/lib/chat/channel-display'
import {
  chatCallPath,
  chatMediaPath,
  chatThreadPath,
  type ChatChannelRef,
} from '@/lib/chat/channel-route'
import { toggleChannelMute } from '@/lib/chat/channel-header-actions'
import { EmptyState } from '@/components/ui/empty-state'
import { loadChannelMediaSummary } from '@/lib/chat/channel-media-summary'
import {
  chatInfoPageAside,
  chatInfoPageGrid,
  chatInfoPageMain,
} from '@/lib/layout-breakpoints'
import { toast } from 'sonner'
import type { Channel } from 'stream-chat'
import { cn } from '@/lib/utils'

export function ContactInfoConnected({
  channelRef,
}: {
  channelRef: ChatChannelRef
}) {
  const router = useRouter()
  const { client, userId } = useChatStream()
  const [title, setTitle] = React.useState('Contact')
  const [subtitle, setSubtitle] = React.useState('')
  const [initials, setInitials] = React.useState('?')
  const [color, setColor] = React.useState('#817CE6')
  const [otherUserId, setOtherUserId] = React.useState<string | null>(null)
  const [channel, setChannel] = React.useState<Channel | null>(null)
  const [muted, setMuted] = React.useState(false)

  const mutualGroups = useUserGroupsInCommonQuery(otherUserId, Boolean(otherUserId))
  const [mediaSummary, setMediaSummary] = React.useState<{
    gallery: number
    docs: number
    links: number
    previewImages: string[]
  }>({ gallery: 0, docs: 0, links: 0, previewImages: [] })

  const startCall = useStartChatCallMutation()
  const joinCall = useJoinChatCallMutation()

  React.useEffect(() => {
    if (!client || !userId) return
    const ch = client.channel(channelRef.type, channelRef.id)
    ch.watch()
      .then(async () => {
        setChannel(ch)
        setMuted(ch.muteStatus().muted ?? false)
        setTitle(channelDisplayTitle(ch))
        setSubtitle(channelDisplaySubtitle(ch, userId))
        const meta = channelAvatarMeta(ch, userId)
        setInitials(meta.initials)
        setColor(meta.color)
        const other = Object.values(ch.state.members || {}).find(
          (m) => m.user?.id && m.user.id !== userId,
        )
        setOtherUserId(other?.user?.id ?? null)
        const media = await loadChannelMediaSummary(ch)
        setMediaSummary({
          gallery: media.images.length,
          docs: media.docs.length,
          links: media.links.length,
          previewImages: media.images.slice(0, 6),
        })
      })
      .catch(() => {})
    return () => {
      ch.stopWatching().catch(() => {})
    }
  }, [channelRef.id, channelRef.type, client, userId])

  const beginCall = async (mode: 'audio' | 'video') => {
    try {
      let creds = await startCall.mutateAsync(channelRef.id)
      if (!creds.roomUrl) creds = await joinCall.mutateAsync(channelRef.id)
      if (!creds.roomUrl) {
        toast.error('Could not start call')
        return
      }
      router.push(chatCallPath(channelRef, mode))
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Call failed'))
    }
  }

  const actions = [
    {
      label: 'Profile',
      icon: User,
      href: otherUserId ? `/profile/${encodeURIComponent(otherUserId)}` : '#',
    },
    { label: 'Search', icon: Search, href: chatThreadPath(channelRef) },
    {
      label: muted ? 'Unmute' : 'Mute',
      icon: VolumeX,
      onClick: () => {
        if (!channel) return
        void toggleChannelMute(channel)
          .then((next) => {
            setMuted(next)
            toast.success(next ? 'Notifications muted' : 'Notifications on')
          })
          .catch((err) => {
            toast.error(getApiErrorMessage(err, 'Could not update mute'))
          })
      },
    },
    {
      label: 'Call history',
      icon: Phone,
      href: `/chat/calls?channelId=${encodeURIComponent(channelRef.id)}`,
    },
    {
      label: 'Video call',
      icon: Video,
      onClick: () => void beginCall('video'),
    },
  ]

  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <div className="flex items-start gap-3 px-4 pt-4">
        <Link
          href={chatThreadPath(channelRef)}
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Contact info</h1>
          <p className="text-sm text-neutral-secondary">
            Profile, shared media and privacy for this chat.
          </p>
        </div>
      </div>

      <div className={cn('px-4 sm:px-6', chatInfoPageGrid)}>
        <div className={cn(chatInfoPageMain)}>
          <div className="rounded-[20px] border border-neutral-border bg-neutral-white p-6 text-center shadow-sm">
            <Avatar initials={initials} color={color} size="xl" />
            <h2 className="mt-4 text-xl font-bold">{title}</h2>
            <p className="text-sm text-neutral-secondary">{subtitle}</p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {actions.map((action) => {
                const Icon = action.icon
                const inner = (
                  <>
                    <Icon className="mx-auto size-5 text-primary-600" />
                    <span className="mt-2 block text-[10px] font-bold text-primary-700">
                      {action.label}
                    </span>
                  </>
                )
                if (action.onClick) {
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={action.onClick}
                      className="rounded-2xl bg-primary-50 py-3"
                    >
                      {inner}
                    </button>
                  )
                }
                return (
                  <Link
                    key={action.label}
                    href={action.href ?? '#'}
                    className="rounded-2xl bg-primary-50 py-3"
                  >
                    {inner}
                  </Link>
                )
              })}
            </div>
          </div>

          <ContactMediaList
            className="mt-6"
            channelRef={channelRef}
            gallery={mediaSummary.gallery}
            docs={mediaSummary.docs}
            links={mediaSummary.links}
          />
        </div>

        <aside className={cn('space-y-4', chatInfoPageAside)}>
          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Shared media</p>
              <Link
                href={chatMediaPath(channelRef)}
                className="text-xs font-semibold text-primary-600"
              >
                See all
              </Link>
            </div>
            {mediaSummary.previewImages.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {mediaSummary.previewImages.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="aspect-square overflow-hidden rounded-lg bg-neutral-surface"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="size-full object-cover" />
                  </a>
                ))}
              </div>
            ) : (
              <EmptyState
                compact
                icon={ImageIcon}
                title="No shared media yet"
                description="Photos and videos from this chat appear here."
                className="py-4"
              />
            )}
          </section>

          <section className="overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white">
            <p className="border-b border-neutral-border px-4 py-3 text-xs font-bold uppercase text-neutral-secondary">
              Mutual · {mutualGroups.data?.length ?? 0}
            </p>
            {mutualGroups.isLoading ? (
              <p className="px-4 py-6 text-center text-xs text-neutral-secondary">
                Loading…
              </p>
            ) : mutualGroups.data && mutualGroups.data.length > 0 ? (
              <ul>
                {mutualGroups.data.slice(0, 4).map((g) => (
                  <li key={g.id}>
                    <div className="flex items-center gap-3 px-4 py-3">
                      <span className="flex size-10 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                        IC
                      </span>
                      <div>
                        <p className="font-bold">{g.name}</p>
                        <p className="text-xs text-neutral-secondary">
                          {g.memberCount} members
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                compact
                icon={Users}
                title="No mutual groups"
                description="Groups you share will show up here."
                className="py-4"
              />
            )}
          </section>

          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
            <p className="text-xs font-bold uppercase text-neutral-secondary">
              Chat settings
            </p>
            <Link
              href="/chat/settings"
              className="mt-3 flex items-center justify-between py-2 text-sm font-semibold"
            >
              Wallpaper, notifications
              <ChevronRight className="size-4 text-neutral-placeholder" />
            </Link>
          </section>

          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
            <p className="text-xs font-bold uppercase text-neutral-secondary">
              Account actions
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full rounded-full border-amber-200 text-amber-800"
            >
              Block {title.split(' ')[0]}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="mt-2 w-full rounded-full border-rose-200 text-rose-700"
            >
              <Flag className="mr-2 size-4" />
              Report {title.split(' ')[0]}
            </Button>
          </section>
        </aside>
      </div>
    </div>
  )
}

function ContactMediaList({
  className,
  channelRef,
  gallery,
  docs,
  links,
}: {
  className?: string
  channelRef: ChatChannelRef
  gallery: number
  docs: number
  links: number
}) {
  const mediaHref = chatMediaPath(channelRef)
  const rows = [
    { label: 'Gallery', meta: `${gallery} images`, tone: 'bg-primary-50' },
    { label: 'Docs', meta: `${docs} documents`, tone: 'bg-orange-50' },
    { label: 'Links', meta: `${links} links`, tone: 'bg-sky-50' },
  ]
  return (
    <section
      className={`overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white ${className ?? ''}`}
    >
      <p className="border-b border-neutral-border px-4 py-3 text-xs font-bold uppercase text-neutral-secondary">
        Media
      </p>
      {rows.map((r) => (
        <Link
          key={r.label}
          href={mediaHref}
          className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-surface"
        >
          <span
            className={`flex size-10 items-center justify-center rounded-xl ${r.tone} text-xs font-bold`}
          >
            •
          </span>
          <span className="flex-1">
            <span className="block font-bold">{r.label}</span>
            <span className="text-xs text-neutral-secondary">{r.meta}</span>
          </span>
          <ChevronRight className="size-4 text-neutral-placeholder" />
        </Link>
      ))}
    </section>
  )
}