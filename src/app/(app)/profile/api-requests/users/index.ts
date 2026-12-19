'use client'

import {
  USER_FOLLOWERS,
  USER_FOLLOWING,
  USER_PUBLIC_PROFILE,
  USER_SEARCH,
  USERS_NEARBY,
  USERS_RECOMMENDATIONS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeConnectionsPage,
  normalizeUserSearchHits,
  publicUserToProfileRecord,
} from '@/lib/users/normalize'
import type { ProfileRecord } from '@/lib/profile-data'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

const CONNECTIONS_PAGE_SIZE = 30

type ConnectionsPageParam = {
  cursor?: string
  q?: string
}

export function useUserByHandleQuery(handleSlug: string | null) {
  const request = useRequest()
  const normalized = handleSlug?.replace(/^@/, '').trim().toLowerCase() ?? ''

  return useQuery({
    queryKey: [USER_SEARCH, normalized],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/search', {
        params: { q: normalized },
      })
      const hits = normalizeUserSearchHits(data)
      const exact =
        hits.find((h) => h.handleSlug.toLowerCase() === normalized)
        ?? hits[0]
      return exact ?? null
    },
    enabled: Boolean(normalized),
  })
}

export function usePublicProfileQuery(userId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_PUBLIC_PROFILE, userId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/users/${userId}`)
      const envelope =
        data && typeof data === 'object' && 'data' in (data as object)
          ? (data as { data: unknown }).data
          : data
      const profile = publicUserToProfileRecord(envelope)
      if (!profile) throw new Error('Profile not found')
      return profile
    },
    enabled: Boolean(userId),
  })
}

function useUserConnectionsInfiniteQuery(
  kind: 'followers' | 'following',
  userId: string | null,
  searchQuery: string,
) {
  const request = useRequest()
  const queryKey =
    kind === 'followers'
      ? USER_FOLLOWERS
      : USER_FOLLOWING

  return useInfiniteQuery({
    queryKey: [queryKey, userId, searchQuery],
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: CONNECTIONS_PAGE_SIZE,
      }
      const cursor = pageParam?.cursor
      const q = pageParam?.q?.trim()
      if (cursor) params.cursor = cursor
      if (q) params.q = q

      const { data } = await request.get<unknown>(
        `/users/${userId}/${kind}`,
        { params },
      )
      const envelope =
        data && typeof data === 'object' && 'data' in (data as object)
          ? (data as { data: unknown }).data
          : data
      return normalizeConnectionsPage(envelope)
    },
    initialPageParam: { cursor: undefined, q: searchQuery } as ConnectionsPageParam,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      if (!lastPage.hasMore || !lastPage.nextCursor) return undefined
      return {
        cursor: lastPage.nextCursor,
        q: lastPageParam.q,
      }
    },
    enabled: Boolean(userId),
  })
}

export function useUserFollowersQuery(
  userId: string | null,
  searchQuery = '',
) {
  return useUserConnectionsInfiniteQuery('followers', userId, searchQuery)
}

export function useUserFollowingQuery(
  userId: string | null,
  searchQuery = '',
) {
  return useUserConnectionsInfiniteQuery('following', userId, searchQuery)
}

export function useFollowUserMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.post(`/users/${userId}/follow`)
    },
    onSuccess: async (_data, userId) => {
      await queryClient.invalidateQueries({ queryKey: [USER_PUBLIC_PROFILE, userId] })
      await queryClient.invalidateQueries({ queryKey: [USER_FOLLOWERS] })
      await queryClient.invalidateQueries({ queryKey: [USER_FOLLOWING] })
      await queryClient.invalidateQueries({ queryKey: [USERS_NEARBY] })
      await queryClient.invalidateQueries({ queryKey: [USERS_RECOMMENDATIONS] })
    },
  })
}

export function useUnfollowUserMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.delete(`/users/${userId}/follow`)
    },
    onSuccess: async (_data, userId) => {
      await queryClient.invalidateQueries({ queryKey: [USER_PUBLIC_PROFILE, userId] })
      await queryClient.invalidateQueries({ queryKey: [USER_FOLLOWERS] })
      await queryClient.invalidateQueries({ queryKey: [USER_FOLLOWING] })
      await queryClient.invalidateQueries({ queryKey: [USERS_NEARBY] })
      await queryClient.invalidateQueries({ queryKey: [USERS_RECOMMENDATIONS] })
    },
  })
}

export type { ProfileRecord }