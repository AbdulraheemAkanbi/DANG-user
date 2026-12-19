'use client'

import * as React from 'react'
import { Loader2, Search, X } from 'lucide-react'
import type { Channel } from 'stream-chat'

import { cn } from '@/lib/utils'

type ChatInThreadSearchProps = {
  channel: Channel
  open: boolean
  onClose: () => void
  onJumpToMessage?: (messageId: string) => void
}

type Hit = {
  id: string
  text: string
}

export function ChatInThreadSearch({
  channel,
  open,
  onClose,
  onJumpToMessage,
}: ChatInThreadSearchProps) {
  const [query, setQuery] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [hits, setHits] = React.useState<Hit[]>([])

  React.useEffect(() => {
    if (!open) {
      setQuery('')
      setHits([])
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return undefined
    const q = query.trim()
    if (q.length < 2) {
      setHits([])
      return undefined
    }

    let cancelled = false
    const timer = window.setTimeout(() => {
      setLoading(true)
      channel
        .getClient()
        .search({
          payload: {
            filter_conditions: { cid: { $eq: channel.cid } },
            query: q,
            limit: 20,
          },
        })
        .then((res) => {
          if (cancelled) return
          const results = res.results ?? []
          setHits(
            results
              .map((row) => {
                const m = row.message
                if (!m?.id) return null
                return {
                  id: m.id,
                  text: m.text?.trim() || '(attachment)',
                }
              })
              .filter((h): h is Hit => h !== null),
          )
        })
        .catch(() => {
          if (!cancelled) setHits([])
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 300)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [channel, channel.cid, open, query])

  if (!open) return null

  return (
    <div className="border-b border-neutral-border bg-neutral-white px-4 py-3">
      <div className="flex items-center gap-2">
        <Search className="size-4 shrink-0 text-neutral-placeholder" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search in this chat"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-placeholder"
          autoFocus
        />
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-8 items-center justify-center rounded-full hover:bg-neutral-surface"
          aria-label="Close search"
        >
          <X className="size-4" />
        </button>
      </div>
      {loading ? (
        <p className="mt-2 flex items-center gap-2 text-xs text-neutral-secondary">
          <Loader2 className="size-3.5 animate-spin" />
          Searching…
        </p>
      ) : null}
      {!loading && query.trim().length >= 2 && hits.length === 0 ? (
        <p className="mt-2 text-xs text-neutral-secondary">No messages found.</p>
      ) : null}
      {hits.length > 0 ? (
        <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                onClick={() => {
                  onJumpToMessage?.(hit.id)
                  onClose()
                }}
                className={cn(
                  'w-full rounded-xl px-2 py-2 text-left text-sm hover:bg-neutral-surface',
                )}
              >
                <span className="line-clamp-2 text-neutral-black">{hit.text}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}