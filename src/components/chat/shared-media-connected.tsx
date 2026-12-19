'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, ImageIcon, Loader2 } from 'lucide-react'
import type { Channel } from 'stream-chat'

import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { useChatStream } from '@/components/chat/chat-stream-provider'
import {
  channelDisplayTitle,
} from '@/lib/chat/channel-display'
import {
  chatInfoPath,
  circleThreadPath,
  decodeChannelKey,
} from '@/lib/chat/channel-route'
import {
  ensureChannelMessagesLoaded,
  loadOlderChannelMessages,
  summarizeChannelMedia,
} from '@/lib/chat/channel-media-summary'
import { cn } from '@/lib/utils'

type Tab = 'gallery' | 'docs' | 'links'

const MESSAGE_PAGE = 50

export function SharedMediaConnected({
  channelKey,
}: {
  channelKey: string
}) {
  const pathname = usePathname()
  const { client } = useChatStream()
  const [tab, setTab] = React.useState<Tab>('gallery')
  const [loading, setLoading] = React.useState(true)
  const [loadingMore, setLoadingMore] = React.useState(false)
  const [hasMoreMessages, setHasMoreMessages] = React.useState(false)
  const [channel, setChannel] = React.useState<Channel | null>(null)
  const [title, setTitle] = React.useState('Chat')
  const [images, setImages] = React.useState<string[]>([])
  const [docs, setDocs] = React.useState<{ url: string; title: string }[]>([])
  const [links, setLinks] = React.useState<string[]>([])

  const backHref = React.useMemo(() => {
    const ref = decodeChannelKey(channelKey)
    if (!ref) return '/circles'
    if (pathname?.startsWith('/chat')) return chatInfoPath(ref)
    return circleThreadPath(ref)
  }, [channelKey, pathname])

  const applySummary = React.useCallback((ch: Channel) => {
    const media = summarizeChannelMedia(ch)
    setImages(media.images)
    setDocs(media.docs)
    setLinks(media.links)
  }, [])

  React.useEffect(() => {
    if (!client) return
    const ref = decodeChannelKey(channelKey)
    if (!ref) {
      setLoading(false)
      return
    }
    const ch = client.channel(ref.type, ref.id)
    let cancelled = false
    ch.watch()
      .then(async () => {
        if (cancelled) return
        setChannel(ch)
        setTitle(channelDisplayTitle(ch))
        await ensureChannelMessagesLoaded(ch, MESSAGE_PAGE)
        if (cancelled) return
        applySummary(ch)
        const count = ch.messagePaginator?.items?.length ?? 0
        setHasMoreMessages(count >= MESSAGE_PAGE)
        setLoading(false)
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
      ch.stopWatching().catch(() => {})
    }
  }, [applySummary, channelKey, client])

  const onLoadMore = () => {
    if (!channel || loadingMore) return
    setLoadingMore(true)
    void loadOlderChannelMessages(channel, MESSAGE_PAGE)
      .then((grew) => {
        applySummary(channel)
        if (!grew) setHasMoreMessages(false)
      })
      .finally(() => setLoadingMore(false))
  }

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'gallery', label: 'Gallery', count: images.length },
    { id: 'docs', label: 'Docs', count: docs.length },
    { id: 'links', label: 'Links', count: links.length },
  ]

  const empty =
    !loading
    && (tab === 'gallery'
      ? images.length === 0
      : tab === 'docs'
        ? docs.length === 0
        : links.length === 0)

  return (
    <div className="min-h-full bg-neutral-background px-4 pb-16 pt-4 sm:px-6 lg:px-8">
      <div className="flex items-start gap-3">
        <Link
          href={backHref}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-neutral-black sm:text-xl">
            Shared media
          </h1>
          <p className="text-sm text-neutral-secondary">
            Photos, videos, docs and links shared in {title}.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-semibold sm:px-4 sm:py-2 sm:text-sm',
              tab === t.id
                ? 'bg-primary-500 text-white'
                : 'bg-neutral-white text-neutral-dark ring-1 ring-neutral-border',
            )}
          >
            {t.label} · {t.count}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary-500" />
        </div>
      ) : empty ? (
        <EmptyState
          icon={ImageIcon}
          title="No shared media yet"
          description="Photos, documents and links from this chat will show up here."
          className="mt-8"
        />
      ) : null}

      {!loading && !empty && tab === 'gallery' ? (
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {images.map((url) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="aspect-square overflow-hidden rounded-xl bg-neutral-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="size-full object-cover" />
            </a>
          ))}
        </div>
      ) : null}

      {!loading && !empty && tab === 'docs' ? (
        <ul className="mt-6 space-y-2">
          {docs.map((d) => (
            <li key={`${d.url}-${d.title}`}>
              <a
                href={d.url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-neutral-border bg-neutral-white px-4 py-3 text-sm font-semibold"
              >
                {d.title}
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {!loading && !empty && tab === 'links' ? (
        <ul className="mt-6 space-y-2">
          {links.map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="block break-all rounded-xl border border-neutral-border bg-neutral-white px-4 py-3 text-sm text-primary-600"
              >
                {url}
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {!loading && hasMoreMessages ? (
        <div className="mt-8 flex justify-center pb-4">
          <Button
            type="button"
            variant="outline"
            className="w-full max-w-sm rounded-full sm:w-auto"
            disabled={loadingMore}
            onClick={onLoadMore}
          >
            {loadingMore ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : null}
            Load more
          </Button>
        </div>
      ) : null}
    </div>
  )
}