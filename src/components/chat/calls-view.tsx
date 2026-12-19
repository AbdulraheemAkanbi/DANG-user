'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  Phone,
  PhoneMissed,
  Plus,
  Search,
  Video,
} from 'lucide-react'

import { useChatCallsInfiniteQuery } from '@/app/(app)/chat/api-requests'
import type { ChatCallLogItem } from '@/lib/chat/api-types'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'all', label: 'All calls' },
  { id: 'audio', label: 'Audio' },
  { id: 'video', label: 'Video' },
  { id: 'missed', label: 'Missed' },
] as const

type TabId = (typeof TABS)[number]['id']

export function CallsView() {
  const searchParams = useSearchParams()
  const channelFilter = searchParams.get('channelId') ?? undefined
  const [tab, setTab] = React.useState<TabId>('all')
  const [query, setQuery] = React.useState('')

  const callsQuery = useChatCallsInfiniteQuery({
    channelId: channelFilter,
    limit: 20,
  })

  const items = React.useMemo(
    () => callsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [callsQuery.data],
  )

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (tab === 'audio' && item.kind && item.kind !== 'audio') return false
      if (tab === 'video' && item.kind && item.kind !== 'video') return false
      if (tab === 'missed' && item.direction !== 'missed') return false
      if (query.trim()) {
        const name = item.otherUser?.name?.toLowerCase() ?? ''
        if (!name.includes(query.trim().toLowerCase())) return false
      }
      return true
    })
  }, [items, query, tab])

  const stats = React.useMemo(() => {
    return {
      calls: items.length,
      missed: items.filter((i) => i.direction === 'missed').length,
    }
  }, [items])

  return (
    <div className="min-h-full bg-neutral-background pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-border bg-neutral-white px-4 py-5 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-black">Calls</h1>
          <p className="mt-1 text-sm text-neutral-secondary">
            Your recent audio and video calls.
          </p>
        </div>
        <Button asChild variant="brand" className="rounded-full font-bold">
          <Link href="/sisters-near-you/search">
            <Plus className="mr-1 size-4" />
            New call
          </Link>
        </Button>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold',
                  tab === t.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-neutral-white text-neutral-secondary ring-1 ring-neutral-border',
                )}
              >
                {t.label}
              </button>
            ))}
            <div className="relative ml-auto min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search calls"
                className="h-10 w-full rounded-full border border-neutral-border bg-neutral-white pl-9 pr-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white">
            {callsQuery.isPending ? (
              <div className="flex justify-center py-16">
                <Loader2 className="size-8 animate-spin text-primary-500" />
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                compact
                className="py-12"
                icon={Phone}
                title="No calls yet"
                description="Start a call from any chat thread."
              />
            ) : (
              <ul className="divide-y divide-neutral-border">
                {filtered.map((item) => (
                  <CallRow key={item.id} item={item} />
                ))}
              </ul>
            )}
            {callsQuery.hasNextPage ? (
              <div className="border-t border-neutral-border p-4">
                <Button
                  variant="outline"
                  className="w-full rounded-full"
                  disabled={callsQuery.isFetchingNextPage}
                  onClick={() => callsQuery.fetchNextPage()}
                >
                  {callsQuery.isFetchingNextPage ? 'Loading…' : 'Load more'}
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="space-y-4">
          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
            <p className="text-sm font-bold">This week</p>
            <div className="mt-3 grid gap-2">
              <StatCard tone="bg-primary-50 text-primary-700" label="Calls" value={String(stats.calls)} />
              <StatCard tone="bg-emerald-50 text-emerald-700" label="Missed" value={String(stats.missed)} />
            </div>
          </section>
          <Link
            href="/chat/settings"
            className="block rounded-[20px] border border-neutral-border bg-neutral-white p-4 text-sm font-semibold text-primary-600"
          >
            Chat settings →
          </Link>
        </aside>
      </div>
    </div>
  )
}

function StatCard({
  tone,
  label,
  value,
}: {
  tone: string
  label: string
  value: string
}) {
  return (
    <div className={cn('rounded-2xl px-4 py-3', tone)}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs font-semibold opacity-80">{label}</p>
    </div>
  )
}

function CallRow({ item }: { item: ChatCallLogItem }) {
  const name = item.otherUser?.name ?? 'Sister'
  const direction = item.direction ?? 'outgoing'
  const Icon =
    direction === 'missed'
      ? PhoneMissed
      : direction === 'incoming'
        ? ArrowDownLeft
        : ArrowUpRight

  const duration =
    item.durationSeconds != null
      ? formatDuration(item.durationSeconds)
      : '—'

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Avatar initials={name.slice(0, 2).toUpperCase()} color="#817CE6" size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-neutral-black">{name}</p>
        <p className="flex items-center gap-1 text-xs text-neutral-secondary">
          <Icon className="size-3.5" />
          {direction}
          <span>·</span>
          {item.startedAt ? new Date(item.startedAt).toLocaleString() : '—'}
        </p>
      </div>
      <span className="text-xs text-neutral-secondary">{duration}</span>
      <div className="flex gap-1">
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-full border border-primary-200 text-primary-600"
          aria-label="Audio call"
        >
          <Phone className="size-4" />
        </button>
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-full border border-primary-200 text-primary-600"
          aria-label="Video call"
        >
          <Video className="size-4" />
        </button>
      </div>
    </li>
  )
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}m ${String(s).padStart(2, '0')}s`
}
