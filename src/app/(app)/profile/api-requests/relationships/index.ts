'use client'

import {
  USER_GROUPS_IN_COMMON,
  USER_MEMBER_SPACES,
  USER_MUTUALS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizeProfileSpaceList } from '@/lib/users/relationship-normalize'
import { normalizeConnectionsPage } from '@/lib/users/normalize'
import type { ProfileSpaceItem } from '@/types/profile-relationships'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'

const MUTUALS_PAGE_SIZE = 30

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

export function useUserGroupsInCommonQuery(userId: string | null, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_GROUPS_IN_COMMON, userId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/users/${userId}/groups-in-common`,
      )
      return normalizeProfileSpaceList(unwrapEnvelope(data))
    },
    enabled: Boolean(userId) && enabled,
  })
}

/** Spaces she's in that you aren't — for self viewer + self id, backend may return spaces you're in. */
export function useUserMemberSpacesQuery(userId: string | null, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_MEMBER_SPACES, userId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/users/${userId}/spaces`)
      return normalizeProfileSpaceList(unwrapEnvelope(data))
    },
    enabled: Boolean(userId) && enabled,
  })
}

type MutualsPageParam = {
  cursor?: string
  q?: string
}

export function useUserMutualsInfiniteQuery(
  userId: string | null,
  searchQuery = '',
  enabled = true,
) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [USER_MUTUALS, userId, searchQuery],
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: MUTUALS_PAGE_SIZE,
      }
      const cursor = pageParam?.cursor
      const q = pageParam?.q?.trim()
      if (cursor) params.cursor = cursor
      if (q) params.q = q

      const { data } = await request.get<unknown>(`/users/${userId}/mutuals`, {
        params,
      })
      const envelope = unwrapEnvelope(data)
      return normalizeConnectionsPage(envelope)
    },
    initialPageParam: { cursor: undefined, q: searchQuery } as MutualsPageParam,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      if (!lastPage.hasMore || !lastPage.nextCursor) return undefined
      return {
        cursor: lastPage.nextCursor,
        q: lastPageParam.q,
      }
    },
    enabled: Boolean(userId) && enabled,
  })
}

export function useUserMutualsPreviewQuery(
  userId: string | null,
  limit = 3,
  enabled = true,
) {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_MUTUALS, 'preview', userId, limit],
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/users/${userId}/mutuals`, {
        params: { limit },
      })
      return normalizeConnectionsPage(unwrapEnvelope(data))
    },
    enabled: Boolean(userId) && enabled,
  })
}

export type { ProfileSpaceItem }