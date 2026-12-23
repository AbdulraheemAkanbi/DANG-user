import { normalizeFeedPost } from '@/lib/spaces/normalize'
import type { FeedPost } from '@/lib/dummy-data'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  const root = asRecord(raw)
  if (!root) return []
  for (const key of ['items', 'posts', 'data']) {
    const v = root[key]
    if (Array.isArray(v)) return v
    const nested = asRecord(v)
    if (nested && Array.isArray(nested.items)) return nested.items as unknown[]
  }
  return []
}

function pickBool(...values: unknown[]): boolean {
  for (const v of values) {
    if (typeof v === 'boolean') return v
  }
  return false
}

function pickString(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

export type SpacePendingPostsPage = {
  posts: FeedPost[]
  nextCursor: string | null
  hasNext: boolean
  hasPrevious: boolean
}

export function normalizeSpacePendingPostsPage(raw: unknown): SpacePendingPostsPage {
  const root = asRecord(raw) ?? {}
  const list = unwrapList(raw)
  const posts = list
    .map((item) => normalizeFeedPost(item))
    .filter((p): p is FeedPost => p !== null)

  const nextCursor = pickString(root.nextCursor) || null
  const hasNext = pickBool(root.hasNext)
  const hasPrevious = pickBool(root.hasPrevious)

  return {
    posts,
    nextCursor,
    hasNext,
    hasPrevious,
  }
}