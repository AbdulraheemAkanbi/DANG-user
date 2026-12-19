import type { FeedPost } from '@/lib/dummy-data'
import {
  authorProfilePath,
  type ProfileViewer,
} from '@/lib/profile-routes'

const MEMBER_USER_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const PLACEHOLDER_AUTHOR_IDS = new Set(['author', 'member', 'user', 'unknown'])

/** True when id is safe to pass to `GET /users/:id`. */
export function isValidMemberUserId(
  id: string | null | undefined,
): id is string {
  const trimmed = id?.trim()
  if (!trimmed) return false
  if (PLACEHOLDER_AUTHOR_IDS.has(trimmed.toLowerCase())) return false
  return MEMBER_USER_ID.test(trimmed)
}

/** Member author for profile / follow APIs — not anonymous or team posts. */
export function postMemberAuthorId(post: FeedPost): string | null {
  if (post.anonymous || post.postedAsTeam) return null
  return isValidMemberUserId(post.author.id) ? post.author.id.trim() : null
}

export function postAuthorProfileHref(
  post: FeedPost,
  options: {
    postHref: string
    viewer?: ProfileViewer | null
  },
): string {
  if (post.anonymous) return options.postHref
  if (post.postedAsTeam && post.spaceId) {
    return `/spaces/${encodeURIComponent(post.spaceId)}`
  }
  if (!isValidMemberUserId(post.author.id)) {
    return options.postHref
  }
  return authorProfilePath(post.author, options.viewer)
}