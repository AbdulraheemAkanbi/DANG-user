'use client'

import {
  FOLLOWING_FEED,
  FOR_YOU_FEED,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizeFeedPostsPage } from '@/lib/posts/thread-normalize'
import { useInfiniteQuery } from '@tanstack/react-query'

export type HomeFeedTab = 'for_you' | 'following'

const FEED_LIMIT = 20

export function useHomeFeedInfiniteQuery(tab: HomeFeedTab) {
  const request = useRequest()
  const queryKey = tab === 'for_you' ? FOR_YOU_FEED : FOLLOWING_FEED

  return useInfiniteQuery({
    queryKey: [queryKey, tab],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: FEED_LIMIT,
        tab,
        sort: 'NEW',
      }
      if (pageParam) params.cursor = pageParam

      const { data } = await request.get<unknown>('/posts/feed', { params })
      return normalizeFeedPostsPage(data)
    },
    getNextPageParam: (last) =>
      last.hasNext && last.nextCursor ? last.nextCursor : undefined,
  })
}