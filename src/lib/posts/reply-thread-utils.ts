import type { Reply } from '@/lib/dummy-data'

/** Replies returned for a thread anchor (root post or reply id). */
export function filterDirectThreadReplies(
  replies: Reply[],
  anchorId: string,
): Reply[] {
  const anchor = anchorId.trim()
  return replies.filter((reply) => {
    const parentId = reply.parentId?.trim()
    return !parentId || parentId === anchor
  })
}