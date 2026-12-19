'use client'

import { POSTS_HUB } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { FeedPost } from '@/lib/dummy-data'
import {
  normalizeFeedPostsCursorPage,
  type FeedPostsCursorPage,
} from '@/lib/posts/feed-page-normalize'
import { useQuery } from '@tanstack/react-query'

export const POSTS_HUB_HOME_ROW_LIMIT = 3

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

export type PostsHubPreview = {
  posts: FeedPost[]
  hasNext: boolean
  nextCursor: string | null
}

export function usePostsHubPreviewQuery(options?: {
  limit?: number
  type?: 'VIDEO' | 'AUDIO' | 'ARTICLE'
  enabled?: boolean
}) {
  const request = useRequest()
  const limit = options?.limit ?? POSTS_HUB_HOME_ROW_LIMIT
  const type = options?.type

  return useQuery({
    queryKey: [POSTS_HUB, 'preview', limit, type ?? 'all'],
    queryFn: async () => {
      const params: Record<string, string | number> = { limit }
      if (type) params.type = type

      const { data } = await request.get<unknown>('/posts/hub', { params })
      const page: FeedPostsCursorPage = normalizeFeedPostsCursorPage(
        unwrapEnvelope(data),
      )
      const preview: PostsHubPreview = {
        posts: page.posts,
        hasNext: page.hasNext,
        nextCursor: page.nextCursor,
      }
      return preview
    },
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
  })
}