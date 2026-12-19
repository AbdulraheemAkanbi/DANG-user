import type { FeedPost } from '@/lib/dummy-data'

export function hubContentTypeLabel(contentType?: string): string {
  const normalized = (contentType ?? '').trim().toUpperCase()
  if (normalized === 'ARTICLE') return 'READ'
  if (normalized === 'VIDEO' || normalized === 'AUDIO') return normalized
  if (normalized) return normalized
  return 'POST'
}

export function hubPostTitle(post: FeedPost): string {
  const title = post.title?.trim()
  if (title) return title
  const firstLine = post.body.trim().split('\n')[0]?.trim()
  if (firstLine) return firstLine
  return 'Untitled'
}

export function hubPostCoverUrl(post: FeedPost): string | undefined {
  return (
    post.coverImageUrl
    ?? post.mediaUrl
    ?? post.mediaUrls?.[0]
    ?? undefined
  )
}

function durationMinutes(post: FeedPost): number | null {
  if (post.readMinutes && post.readMinutes > 0) return post.readMinutes
  if (post.durationSeconds && post.durationSeconds > 0) {
    return Math.max(1, Math.ceil(post.durationSeconds / 60))
  }
  return null
}

export function hubPostMetaLabel(post: FeedPost): string {
  const type = (post.contentType ?? '').toUpperCase()
  const minutes = durationMinutes(post)

  if (type === 'VIDEO' && minutes) return `${minutes} min watch`
  if (type === 'AUDIO' && minutes) return `${minutes} min listen`
  if (type === 'ARTICLE' && minutes) return `${minutes} min read`

  if (post.author.name) return `By ${post.author.name}`
  if (post.timeAgo) return post.timeAgo
  return 'View'
}

export function hubPostShowVideoIcon(post: FeedPost): boolean {
  return (post.contentType ?? '').toUpperCase() === 'VIDEO'
}

export function hubPostTypeBadge(post: FeedPost): string | null {
  if (post.showNewBadge) return 'NEW'
  return null
}