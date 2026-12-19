import type { FeedPost, ProfileRepostItem, Reply } from '@/lib/dummy-data'
import type { HistoryFeedItem } from '@/lib/history-data'
import { normalizeFeedPostsCursorPage } from '@/lib/posts/feed-page-normalize'
import { normalizeFeedPost } from '@/lib/spaces/normalize'

export type { FeedPostsCursorPage } from '@/lib/posts/feed-page-normalize'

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
  for (const key of ['data', 'items', 'replies', 'posts', 'thread', 'results']) {
    const v = root[key]
    if (Array.isArray(v)) return v
    const nested = asRecord(v)
    if (nested) {
      for (const k of ['items', 'replies', 'posts', 'thread']) {
        if (Array.isArray(nested[k])) return nested[k] as unknown[]
      }
    }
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

function pickNumber(...values: unknown[]): number {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value)
      if (Number.isFinite(n)) return n
    }
  }
  return 0
}

function formatTimeAgoSimple(iso: string): string {
  const then = new Date(iso).getTime()
  if (!Number.isFinite(then)) return ''
  const mins = Math.floor((Date.now() - then) / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return new Date(iso).toLocaleDateString()
}

function normalizeReplyRow(raw: unknown): Reply | null {
  const row = asRecord(raw)
  if (!row) return null
  const post = normalizeFeedPost(raw)
  if (!post) return null

  const authorSrc =
    asRecord(row.author) ?? asRecord(row.user) ?? asRecord(row.createdBy) ?? {}
  const profile = asRecord(authorSrc.profile) ?? {}
  const name =
    pickString(profile.displayName, authorSrc.displayName, authorSrc.name)
    || post.author.name
  const handleRaw = pickString(profile.handle, authorSrc.handle, authorSrc.username)
  const handle = handleRaw.startsWith('@')
    ? handleRaw
    : handleRaw
      ? `@${handleRaw}`
      : post.author.handle

  const parentId = pickString(
    row.parentId,
    row.parentPostId,
    asRecord(row.parent)?.id,
    row.replyToId,
  )

  return {
    id: post.id,
    author: {
      ...post.author,
      name,
      handle,
      avatarSrc: post.author.avatarSrc,
    },
    body: post.body,
    timeAgo: post.timeAgo,
    likes: post.likes,
    parentId: parentId || undefined,
    mediaUrls: post.mediaUrls,
    myReaction: post.myReaction,
    repliesCount: post.replies,
  }
}

export function feedPostToReply(
  post: FeedPost,
  parentId?: string,
  extras?: Partial<Pick<Reply, 'isYou' | 'timeAgo'>>,
): Reply {
  return {
    id: post.id,
    author: post.author,
    body: post.body,
    timeAgo: extras?.timeAgo ?? post.timeAgo,
    likes: post.likes,
    parentId,
    mediaUrls: post.mediaUrls,
    myReaction: post.myReaction,
    repliesCount: post.replies,
    isYou: extras?.isYou,
  }
}

export type PostThreadPage = {
  post: FeedPost | null
  replies: Reply[]
  nextCursor: string | null
  hasNext: boolean
  hasPrevious: boolean
}

export function normalizePostThreadPage(
  raw: unknown,
  rootPostId?: string,
): PostThreadPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}

  const postRaw =
    body.post
    ?? body.parent
    ?? body.root
    ?? body.parentPost
  let post = postRaw ? normalizeFeedPost(postRaw) : null

  const replySource =
    body.replies
    ?? body.items
    ?? (postRaw ? null : body)
  const list = unwrapList(replySource ?? raw).filter((item) => {
    if (!post) return true
    const row = asRecord(item)
    const id = pickString(row?.id, row?._id)
    return id !== post.id
  })

  if (!post && list.length > 0) {
    const rootCandidate =
      (rootPostId
        ? list.find((item) => {
            const row = asRecord(item)
            return pickString(row?.id, row?._id) === rootPostId
          })
        : undefined) ?? list[0]
    if (rootCandidate) {
      post = normalizeFeedPost(rootCandidate)
    }
  }

  if (!post && rootPostId) {
    const single = normalizeFeedPost(body)
    if (single?.id === rootPostId) post = single
  }

  const replies = list
    .map((item) => normalizeReplyRow(item))
    .filter((r): r is Reply => r !== null)
    .filter((r) => !post || r.id !== post.id)

  const nextCursor =
    pickString(body.nextCursor, body.cursor, asRecord(body.pagination)?.nextCursor)
    || null

  const hasNext =
    body.hasNext !== undefined && body.hasNext !== null
      ? pickBool(body.hasNext)
      : Boolean(nextCursor)

  const hasPrevious = pickBool(body.hasPrevious)

  return { post, replies, nextCursor, hasNext, hasPrevious }
}

export function normalizeFeedPostsPage(raw: unknown) {
  return normalizeFeedPostsCursorPage(raw)
}

export function normalizePostsPage(raw: unknown): {
  posts: FeedPost[]
  page: number
  pageSize: number
  totalPages: number
} {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const posts = unwrapList(raw)
    .map((item) => {
      const row = asRecord(item)
      if (row && pickString(row.parentId, row.parentPostId)) return null
      return normalizeFeedPost(item)
    })
    .filter((p): p is FeedPost => p !== null)

  const page = pickNumber(body.page) || 1
  const pageSize = pickNumber(body.pageSize, body.limit) || 20
  const total = pickNumber(body.total) || posts.length
  const totalPages =
    pickNumber(body.totalPages)
    || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return { posts, page, pageSize, totalPages }
}

export function normalizeProfileRepostsPage(raw: unknown): {
  items: ProfileRepostItem[]
  page: number
  totalPages: number
} {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const list = unwrapList(raw)

  const items = list
    .map((item): ProfileRepostItem | null => {
      const row = asRecord(item)
      if (!row) return null
      const repostId = pickString(row.id, row.repostId)
      const postRaw = row.post ?? row.originalPost ?? row.targetPost ?? row.sharedPost
      const post = normalizeFeedPost(postRaw ?? item)
      if (!repostId || !post) return null
      const createdAt = pickString(row.createdAt, row.repostedAt)
      return {
        repostId,
        repostedAgo: createdAt ? formatTimeAgoSimple(createdAt) : '—',
        post,
      }
    })
    .filter((x): x is ProfileRepostItem => x !== null)

  const page = pickNumber(body.page) || 1
  const pageSize = pickNumber(body.pageSize) || 20
  const total = pickNumber(body.total) || items.length
  const totalPages =
    pickNumber(body.totalPages)
    || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return { items, page, totalPages }
}

export function postToHistoryItem(
  post: FeedPost,
  tab: 'bookmarks' | 'likes',
  savedAt?: string | null,
): HistoryFeedItem {
  const label =
    tab === 'bookmarks'
      ? savedAt
        ? `Saved ${formatTimeAgoSimple(savedAt)}`
        : 'Saved'
      : savedAt
        ? `Liked ${formatTimeAgoSimple(savedAt)}`
        : 'Liked'

  const isVideo =
    post.contentType === 'VIDEO'
    || (post.hasMedia && post.mediaUrl?.includes('.mp4'))

  return {
    id: `${tab}-${post.id}`,
    post,
    historyLabel: label,
    savedAt: tab === 'bookmarks' ? savedAt ?? undefined : undefined,
    likedAt: tab === 'likes' ? savedAt ?? undefined : undefined,
    fromSpace: post.space,
    hasVideo: isVideo,
  }
}

export function normalizeSavedOrLikedPage(
  raw: unknown,
  tab: 'bookmarks' | 'likes',
): { items: HistoryFeedItem[]; nextCursor: string | null } {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const list = unwrapList(raw)

  const items = list
    .map((item): HistoryFeedItem | null => {
      const row = asRecord(item)
      if (!row) return null
      const postRaw = row.post ?? item
      const post = normalizeFeedPost(postRaw)
      if (!post) return null
      const at = pickString(
        row.savedAt,
        row.likedAt,
        row.createdAt,
        row.engagedAt,
      )
      return postToHistoryItem(post, tab, at || null)
    })
    .filter((x): x is HistoryFeedItem => x !== null)

  const nextCursor =
    pickString(body.nextCursor, body.cursor, asRecord(body.pagination)?.nextCursor)
    || null

  return { items, nextCursor }
}