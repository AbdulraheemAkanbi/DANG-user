'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Bell,
  BellOff,
  ChevronRight,
  Loader2,
  MessageCircle,
  Phone,
  Search,
  UserPlus,
  Users,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import type { Channel } from 'stream-chat'

import {
  useJoinChatCallMutation,
  useStartChatCallMutation,
} from '@/app/(app)/chat/api-requests'
import { ChatConfirmModalHost } from '@/components/chat/chat-info-confirm-host'
import { ChatUiProvider, useChatUi } from '@/components/chat/chat-context'
import { useChatStream } from '@/components/chat/chat-stream-provider'
import { useOpenDm } from '@/components/chat/use-open-dm'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { getApiClient } from '@/hooks/use-request'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  leaveGroupChannel,
  toggleChannelMute,
} from '@/lib/chat/channel-header-actions'
import { decodeChannelKey, type ChatChannelRef } from '@/lib/chat/channel-route'
import { chatCallPath } from '@/lib/chat/channel-route'
import { loadChannelMediaSummary } from '@/lib/chat/channel-media-summary'
import { hashColor, initialsFromName } from '@/lib/chat-display-utils'
import {
  chatInfoPageAside,
  chatInfoPageGrid,
  chatInfoPageMain,
} from '@/lib/layout-breakpoints'
import { cn } from '@/lib/utils'

type MemberRow = {
  id: string
  name: string
  initials: string
  color: string
  subtitle?: string
  online?: boolean
  avatarUrl?: string
}

export function GroupInfoConnected({ channelKey }: { channelKey: string }) {
  return (
    <ChatUiProvider>
      <GroupInfoConnectedInner channelKey={channelKey} />
      <ChatConfirmModalHost />
    </ChatUiProvider>
  )
}

function GroupInfoConnectedInner({ channelKey }: { channelKey: string }) {
  const router = useRouter()
  const apiRequest = React.useMemo(() => getApiClient(), [])
  const { client, userId } = useChatStream()
  const { askChatConfirm } = useChatUi()
  const { openDm } = useOpenDm()
  const startCall = useStartChatCallMutation()
  const joinCall = useJoinChatCallMutation()

  const [loading, setLoading] = React.useState(true)
  const [channelRef, setChannelRef] = React.useState<ChatChannelRef | null>(null)
  const [channel, setChannel] = React.useState<Channel | null>(null)
  const [name, setName] = React.useState('Group')
  const [description, setDescription] = React.useState('')
  const [memberCount, setMemberCount] = React.useState(0)
  const [onlineCount, setOnlineCount] = React.useState(0)
  const [members, setMembers] = React.useState<MemberRow[]>([])
  const [memberFilter, setMemberFilter] = React.useState('')
  const [muted, setMuted] = React.useState(false)
  const [mediaCounts, setMediaCounts] = React.useState({
    gallery: 0,
    docs: 0,
    links: 0,
  })

  React.useEffect(() => {
    if (!client || !userId) return
    const ref = decodeChannelKey(channelKey)
    if (!ref) {
      setLoading(false)
      return
    }
    setChannelRef(ref)
    const ch = client.channel(ref.type, ref.id)
    let cancelled = false
    ch.watch()
      .then(async () => {
        if (cancelled) return
        setChannel(ch)
        const data = (ch.data || {}) as Record<string, unknown>
        const n = typeof data.name === 'string' ? data.name.trim() : ''
        if (n) setName(n)
        if (typeof data.description === 'string') {
          setDescription(data.description.trim())
        }
        const list = Object.values(ch.state.members || {})
        let online = 0
        const rows: MemberRow[] = list.map((m) => {
          const u = m.user
          const label = u?.name || u?.id || 'Member'
          if (u?.online) online += 1
          const image = u?.image
          return {
            id: u?.id || '',
            name: label,
            initials: initialsFromName(label),
            color: hashColor(u?.id || label),
            subtitle: u?.id === userId ? 'You' : undefined,
            online: u?.online ?? false,
            avatarUrl:
              typeof image === 'string' && image.trim() ? image.trim() : undefined,
          }
        })
        rows.sort((a, b) => {
          if (a.id === userId) return -1
          if (b.id === userId) return 1
          return a.name.localeCompare(b.name)
        })
        setMembers(rows)
        setMemberCount(rows.length)
        setOnlineCount(online)
        setMuted(ch.muteStatus().muted ?? false)
        const media = await loadChannelMediaSummary(ch)
        setMediaCounts({
          gallery: media.images.length,
          docs: media.docs.length,
          links: media.links.length,
        })
        setLoading(false)
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
      ch.stopWatching().catch(() => {})
    }
  }, [channelKey, client, userId])

  const beginCall = async (mode: 'audio' | 'video') => {
    if (!channelRef) return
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

  const filteredMembers = React.useMemo(() => {
    const q = memberFilter.trim().toLowerCase()
    if (!q) return members
    return members.filter((m) => m.name.toLowerCase().includes(q))
  }, [memberFilter, members])

  const onLeave = () => {
    if (!channel || !userId) return
    askChatConfirm(
      'leave-circle',
      async () => {
        try {
          await leaveGroupChannel(channel, userId, apiRequest)
          toast.success('Left circle')
          router.push('/circles')
        } catch (err) {
          toast.error(getApiErrorMessage(err, 'Could not leave circle'))
          throw err
        }
      },
      { groupName: name },
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary-500" />
      </div>
    )
  }

  const threadHref = `/circles/${channelKey}`

  return (
    <div className="min-h-full bg-neutral-background px-4 pb-16 pt-4 min-[1001px]:px-8">
      <GroupInfoHeader channelKey={channelKey} name={name} />

      <div className={chatInfoPageGrid}>
        <div className={chatInfoPageMain}>
          <GroupHero
            name={name}
            description={description}
            memberCount={memberCount}
            onlineCount={onlineCount}
            members={members}
          />

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
            <ActionTile
              icon={MessageCircle}
              label="Message"
              href={threadHref}
            />
            <ActionTile
              icon={Phone}
              label="Audio"
              onClick={() => void beginCall('audio')}
            />
            <ActionTile
              icon={Video}
              label="Video"
              onClick={() => void beginCall('video')}
            />
            <ActionTile
              icon={muted ? BellOff : Bell}
              label="Mute"
              onClick={() => {
                if (!channel) return
                void toggleChannelMute(channel)
                  .then((next) => {
                    setMuted(next)
                    toast.success(next ? 'Notifications muted' : 'Notifications on')
                  })
                  .catch((err) => {
                    toast.error(getApiErrorMessage(err, 'Could not update mute'))
                  })
              }}
            />
            <ActionTile icon={Search} label="Search" href={threadHref} />
          </div>

          <MediaSection
            channelKey={channelKey}
            gallery={mediaCounts.gallery}
            docs={mediaCounts.docs}
            links={mediaCounts.links}
            className="mt-6"
          />

          <SettingsSection className="mt-6" />
        </div>

        <aside className={chatInfoPageAside}>
          <MembersPanel
            count={memberCount}
            filter={memberFilter}
            onFilter={setMemberFilter}
            members={filteredMembers}
            currentUserId={userId}
            onMessage={(id) => {
              if (id && id !== userId) openDm(id)
            }}
          />
          <div className="mt-4 overflow-hidden rounded-[20px] border border-rose-200 bg-rose-50/80">
            <button
              type="button"
              onClick={onLeave}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-bold text-rose-700 hover:bg-rose-100/80"
            >
              Leave circle
            </button>
            <button
              type="button"
              onClick={() => toast.message('Report is not available yet.')}
              className="flex w-full items-center gap-3 border-t border-rose-200/80 px-4 py-3 text-left text-sm font-bold text-rose-700 hover:bg-rose-100/80"
            >
              Report circle
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

function GroupInfoHeader({
  channelKey,
  name,
}: {
  channelKey: string
  name: string
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <Link
          href={`/circles/${channelKey}`}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-neutral-black">Group info</h1>
          <p className="text-sm text-neutral-secondary">
            Manage {name} — media, settings and members.
          </p>
        </div>
      </div>
      <Button variant="brand" size="sm" className="w-full rounded-full sm:w-auto">
        <UserPlus className="mr-1.5 size-4" />
        Invite members
      </Button>
    </div>
  )
}

function GroupHero({
  name,
  description,
  memberCount,
  onlineCount,
  members,
}: {
  name: string
  description: string
  memberCount: number
  onlineCount: number
  members: MemberRow[]
}) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white shadow-sm">
      <div className="h-36 bg-gradient-to-r from-primary-500 to-pink-400" />
      <div className="px-6 pb-6">
        <div className="-mt-10 flex -space-x-2">
          {members.slice(0, 3).map((m) => (
            <Avatar
              key={m.id}
              initials={m.initials}
              color={m.color}
              src={m.avatarUrl}
              size="lg"
              className="ring-2 ring-white"
            />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold">{name}</h2>
          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
            Private
          </span>
        </div>
        <p className="mt-2 text-sm text-neutral-secondary">
          {description || 'No description yet.'}
        </p>
        <p className="mt-2 text-xs font-semibold text-neutral-secondary">
          {memberCount} Members ·{' '}
          <span className="text-emerald-600">{onlineCount} Online</span>
        </p>
      </div>
    </div>
  )
}

function ActionTile({
  icon: Icon,
  label,
  href,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href?: string
  onClick?: () => void
}) {
  const inner = (
    <>
      <Icon className="mx-auto size-5 text-primary-600" />
      <span className="mt-2 block text-[10px] font-bold text-primary-700">
        {label}
      </span>
    </>
  )
  if (href) {
    return (
      <Link
        href={href}
        className="rounded-2xl bg-primary-50 py-3 text-center hover:bg-primary-100/80"
      >
        {inner}
      </Link>
    )
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl bg-primary-50 py-3 text-center hover:bg-primary-100/80"
    >
      {inner}
    </button>
  )
}

function MediaSection({
  channelKey,
  gallery,
  docs,
  links,
  className,
}: {
  channelKey: string
  gallery: number
  docs: number
  links: number
  className?: string
}) {
  const rows = [
    {
      label: 'Gallery',
      meta: `${gallery} photos & videos`,
      tone: 'bg-primary-50 text-primary-700',
    },
    {
      label: 'Docs',
      meta: `${docs} documents`,
      tone: 'bg-orange-50 text-orange-700',
    },
    {
      label: 'Links',
      meta: `${links} shared links`,
      tone: 'bg-sky-50 text-sky-700',
    },
  ]
  return (
    <section
      className={cn(
        'overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white',
        className,
      )}
    >
      <p className="border-b border-neutral-border px-4 py-3 text-xs font-bold uppercase text-neutral-secondary">
        Media
      </p>
      {rows.map((r) => (
        <Link
          key={r.label}
          href={`/circles/${channelKey}/media`}
          className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-surface"
        >
          <span
            className={cn(
              'flex size-10 items-center justify-center rounded-xl text-xs font-bold',
              r.tone,
            )}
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

function SettingsSection({ className }: { className?: string }) {
  const rows = [
    { label: 'General', meta: 'Name, description and photo' },
    { label: 'Privacy', meta: 'Who can join and invite' },
    { label: 'Notifications', meta: 'All messages · Sessions' },
  ]
  return (
    <section
      className={cn(
        'overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white',
        className,
      )}
    >
      <p className="border-b border-neutral-border px-4 py-3 text-xs font-bold uppercase text-neutral-secondary">
        Settings
      </p>
      {rows.map((r) => (
        <button
          key={r.label}
          type="button"
          className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-neutral-surface"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-surface text-xs font-bold text-neutral-secondary">
            •
          </span>
          <span className="flex-1">
            <span className="block font-bold">{r.label}</span>
            <span className="text-xs text-neutral-secondary">{r.meta}</span>
          </span>
          <ChevronRight className="size-4 text-neutral-placeholder" />
        </button>
      ))}
    </section>
  )
}

function MembersPanel({
  count,
  filter,
  onFilter,
  members,
  currentUserId,
  onMessage,
}: {
  count: number
  filter: string
  onFilter: (v: string) => void
  members: MemberRow[]
  currentUserId: string | null
  onMessage: (id: string) => void
}) {
  const [showAll, setShowAll] = React.useState(false)
  const visible = showAll ? members : members.slice(0, 12)
  const listMaxH = showAll ? 'max-h-[min(70vh,560px)]' : 'max-h-[360px]'

  return (
    <section className="overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white shadow-sm">
      <div className="flex items-center justify-between border-b border-neutral-border px-4 py-3">
        <p className="text-sm font-bold">Members · {count}</p>
        <Search className="size-4 shrink-0 text-neutral-placeholder" />
      </div>
      <div className="px-3 pb-2 pt-2">
        <input
          value={filter}
          onChange={(e) => onFilter(e.target.value)}
          placeholder="Search members"
          className="h-9 w-full rounded-full border border-neutral-border px-3 text-xs outline-none"
        />
      </div>
      {members.length === 0 ? (
        <EmptyState
          compact
          icon={Users}
          title="No members match"
          description="Try another name or clear the search."
          className="py-6"
        />
      ) : (
        <ul className={cn('overflow-y-auto px-2 pb-2', listMaxH)}>
          {visible.map((m) => (
            <li
              key={m.id}
              className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-neutral-surface"
            >
              <Avatar
                initials={m.initials}
                color={m.color}
                src={m.avatarUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {m.name}
                  {m.id === currentUserId ? ' (You)' : ''}
                </p>
                <p className="truncate text-xs text-neutral-secondary">
                  {m.subtitle || (m.online ? 'Online' : 'Member')}
                </p>
              </div>
              {m.id && m.id !== currentUserId ? (
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    aria-label={`Message ${m.name}`}
                    onClick={() => onMessage(m.id)}
                    className="inline-flex size-8 items-center justify-center rounded-full text-primary-600 hover:bg-primary-50"
                  >
                    <MessageCircle className="size-4" />
                  </button>
                  <Link
                    href={`/profile/${encodeURIComponent(m.id)}`}
                    aria-label={`View ${m.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-full text-primary-600 hover:bg-primary-50"
                  >
                    <UserPlus className="size-4" />
                  </Link>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {members.length > 12 && !showAll ? (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mx-3 mb-3 w-[calc(100%-1.5rem)] rounded-full border border-neutral-border py-2 text-sm font-semibold text-primary-600 hover:bg-neutral-surface"
        >
          View all members
        </button>
      ) : null}
    </section>
  )
}