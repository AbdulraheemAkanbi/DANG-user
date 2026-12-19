import type { FeedPost } from '@/lib/dummy-data'
import { normalizeFeedPost } from '@/lib/spaces/normalize'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrap(raw: unknown): Record<string, unknown> | null {
  const root = asRecord(raw)
  if (!root) return null
  const nested = asRecord(root.data)
  return nested ?? root
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  const root = asRecord(raw)
  if (!root) return []
  for (const key of ['items', 'data', 'posts', 'results']) {
    const v = root[key]
    if (Array.isArray(v)) return v
    const nested = asRecord(v)
    if (nested && Array.isArray(nested.items)) return nested.items as unknown[]
  }
  return []
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickBool(...values: unknown[]): boolean {
  for (const value of values) {
    if (value === true || value === 'true') return true
    if (value === false || value === 'false') return false
  }
  return false
}

export type FeedPostsCursorPage = {
  posts: FeedPost[]
  nextCursor: string | null
  hasNext: boolean
  hasPrevious: boolean
}

/** Cursor pages: `{ items, nextCursor, hasNext, hasPrevious }` from feed / space posts. */
export function normalizeFeedPostsCursorPage(raw: unknown): FeedPostsCursorPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const posts = unwrapList(raw)
    .map(normalizeFeedPost)
    .filter((p): p is FeedPost => p !== null)

  const nextCursor =
    pickString(
      body.nextCursor,
      body.cursor,
      body.next,
      asRecord(body.pagination)?.nextCursor,
    ) || null

  const hasNext =
    body.hasNext !== undefined && body.hasNext !== null
      ? pickBool(body.hasNext)
      : Boolean(nextCursor)

  const hasPrevious = pickBool(body.hasPrevious)

  return { posts, nextCursor, hasNext, hasPrevious }
}