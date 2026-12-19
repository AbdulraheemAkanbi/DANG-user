'use client'

import { COMMUNITY_FEED, FEED_POST } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { Reply } from '@/lib/dummy-data'
import {
  normalizeFeedPostsPage,
  normalizePostThreadPage,
  type PostThreadPage,
} from '@/lib/posts/thread-normalize'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'

export type CommunityFeedSort = 'top' | 'latest'

/** `GET /posts/{id}/thread` query `sort` — not feed sort. */
export type PostThreadSort = 'relevant' | 'recent'

const FEED_LIMIT = 20
export const POST_THREAD_REPLY_LIMIT = 20

function feedSortParam(sort: CommunityFeedSort): 'TRENDING' | 'NEW' {
  return sort === 'top' ? 'TRENDING' : 'NEW'
}

export function useCommunityFeedInfiniteQuery(sort: CommunityFeedSort) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [COMMUNITY_FEED, sort],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: FEED_LIMIT,
        sort: feedSortParam(sort),
        tab: 'for_you',
      }
      if (pageParam) params.cursor = pageParam

      const { data } = await request.get<unknown>('/posts/feed', { params })
      return normalizeFeedPostsPage(data)
    },
    getNextPageParam: (last) =>
      last.hasNext && last.nextCursor ? last.nextCursor : undefined,
  })
}

/** Post detail + replies — `GET /posts/{postId}/thread` (not `GET /posts/{id}` alone). */
export function usePostThreadInfiniteQuery(
  postId: string | null,
  sort: PostThreadSort = 'recent',
) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [FEED_POST, postId, 'thread', sort],
    enabled: Boolean(postId),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: POST_THREAD_REPLY_LIMIT,
        sort,
      }
      if (pageParam) params.cursor = pageParam

      const { data } = await request.get<unknown>(
        `/posts/${postId}/thread`,
        { params },
      )
      return normalizePostThreadPage(data, postId ?? undefined)
    },
    getNextPageParam: (last) =>
      last.hasNext && last.nextCursor ? last.nextCursor : undefined,
  })
}

/** @deprecated Prefer `usePostThreadInfiniteQuery` — same `/thread` endpoint. */
export function usePostThreadQuery(
  postId: string | null,
  sort: PostThreadSort = 'recent',
) {
  const request = useRequest()

  return useQuery({
    queryKey: [FEED_POST, postId, 'thread', sort, 'single'],
    enabled: Boolean(postId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/posts/${postId}/thread`, {
        params: { limit: POST_THREAD_REPLY_LIMIT, sort },
      })
      return normalizePostThreadPage(data, postId ?? undefined)
    },
  })
}

export function mergeThreadReplies(pages: PostThreadPage[]): Reply[] {
  const seen = new Set<string>()
  const merged: Reply[] = []
  for (const page of pages) {
    for (const reply of page.replies) {
      if (seen.has(reply.id)) continue
      seen.add(reply.id)
      merged.push(reply)
    }
  }
  return merged
}