'use client'

import {
  POSTS_LIKED,
  POSTS_MINE,
  POSTS_SAVED,
  POSTS_USER,
  POSTS_USER_REPOSTS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeFeedPostsPage,
  normalizePostsPage,
  normalizeProfileRepostsPage,
  normalizeSavedOrLikedPage,
} from '@/lib/posts/thread-normalize'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export type UserPostsTab = 'posts' | 'media' | 'replies'

const USER_POSTS_LIMIT = 20
const MINE_PAGE_SIZE = 20

export function useMyPostsInfiniteQuery(options?: { enabled?: boolean }) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [POSTS_MINE, 'PUBLISHED'],
    enabled: options?.enabled ?? true,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await request.get<unknown>('/posts/mine', {
        params: {
          page: pageParam,
          pageSize: MINE_PAGE_SIZE,
          status: 'PUBLISHED',
        },
      })
      return normalizePostsPage(data)
    },
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
  })
}

export function useUserPostsInfiniteQuery(
  userId: string | null,
  tab: UserPostsTab,
  options?: { enabled?: boolean },
) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [POSTS_USER, userId, tab],
    enabled: (options?.enabled ?? true) && Boolean(userId),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: USER_POSTS_LIMIT,
        tab,
        sort: 'NEW',
      }
      if (pageParam) params.cursor = pageParam

      const { data } = await request.get<unknown>(`/posts/user/${userId}`, {
        params,
      })
      return normalizeFeedPostsPage(data)
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useUserRepostsQuery(
  userId: string | null,
  page = 1,
  options?: { enabled?: boolean },
) {
  const request = useRequest()

  return useQuery({
    queryKey: [POSTS_USER_REPOSTS, userId, page],
    enabled: (options?.enabled ?? true) && Boolean(userId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/posts/user/${userId}/reposts`,
        { params: { page, pageSize: MINE_PAGE_SIZE } },
      )
      return normalizeProfileRepostsPage(data)
    },
  })
}

export function useSavedPostsInfiniteQuery(options?: { enabled?: boolean }) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [POSTS_SAVED],
    enabled: options?.enabled ?? true,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: USER_POSTS_LIMIT }
      if (pageParam) params.cursor = pageParam

      const { data } = await request.get<unknown>('/posts/saved', { params })
      return normalizeSavedOrLikedPage(data, 'bookmarks')
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useLikedPostsInfiniteQuery(options?: { enabled?: boolean }) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [POSTS_LIKED],
    enabled: options?.enabled ?? true,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: USER_POSTS_LIMIT }
      if (pageParam) params.cursor = pageParam

      const { data } = await request.get<unknown>('/posts/liked', { params })
      return normalizeSavedOrLikedPage(data, 'likes')
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useDeleteRepostMutation(userId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (repostId: string) => {
      await request.delete(`/posts/reposts/${repostId}`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [POSTS_USER_REPOSTS, userId],
      })
    },
  })
}