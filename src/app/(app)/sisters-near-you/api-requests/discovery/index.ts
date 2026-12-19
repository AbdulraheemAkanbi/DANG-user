'use client'

import {
  USERS_MEMBER_SEARCH,
  USERS_NEARBY,
  USERS_RECOMMENDATIONS,
  USERS_RECENT_SEARCHES,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  extractMemberList,
  normalizeNearbyMemberPage,
  normalizeRecommendationsMemberPage,
  normalizeRecommendationsPreview,
  type NearbyMemberPage,
  type RecommendationsMemberPage,
  type RecommendationsPreview,
} from '@/lib/sisters/normalize'
import type { SisterProfile } from '@/lib/sisters-data'
import type { ProfileInterest } from '@/types/auth'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

const DEFAULT_RADIUS_KM = 20

type NearbyPageParam = {
  page: number
  pageSize: number
  interest?: ProfileInterest
  radiusKm?: number
}

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

export function useUsersNearbyInfiniteQuery(options?: {
  interest?: ProfileInterest
  radiusKm?: number
  pageSize?: number
  enabled?: boolean
}) {
  const request = useRequest()
  const pageSize = options?.pageSize ?? 20
  const radiusKm = options?.radiusKm ?? DEFAULT_RADIUS_KM
  const interest = options?.interest
  const enabled = options?.enabled ?? true

  return useInfiniteQuery({
    queryKey: [USERS_NEARBY, interest, radiusKm, pageSize],
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        page: pageParam.page,
        pageSize: pageParam.pageSize,
        radiusKm: pageParam.radiusKm ?? radiusKm,
      }
      if (pageParam.interest) params.interest = pageParam.interest

      const { data } = await request.get<unknown>('/users/nearby', { params })
      return normalizeNearbyMemberPage(unwrapEnvelope(data), {
        page: pageParam.page,
        pageSize: pageParam.pageSize,
      })
    },
    initialPageParam: {
      page: 1,
      pageSize,
      interest,
      radiusKm,
    } as NearbyPageParam,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      if (!lastPage.hasNext) return undefined
      return {
        ...lastPageParam,
        page: lastPageParam.page + 1,
      }
    },
    enabled,
  })
}

export function useUsersNearbyPreviewQuery(options?: {
  interest?: ProfileInterest
  pageSize?: number
  enabled?: boolean
}) {
  const request = useRequest()
  const pageSize = options?.pageSize ?? 3
  const interest = options?.interest

  return useQuery({
    queryKey: [USERS_NEARBY, 'preview', interest, pageSize],
    queryFn: async () => {
      const params: Record<string, string | number> = {
        page: 1,
        pageSize,
        radiusKm: DEFAULT_RADIUS_KM,
      }
      if (interest) params.interest = interest

      const { data } = await request.get<unknown>('/users/nearby', { params })
      return normalizeNearbyMemberPage(unwrapEnvelope(data), {
        page: 1,
        pageSize,
      })
    },
    enabled: options?.enabled ?? true,
  })
}

type RecommendationsPageParam = {
  page: number
  pageSize: number
  interest?: ProfileInterest
}

const RECOMMENDATIONS_DEFAULT_PAGE_SIZE = 20

export function useUsersRecommendationsInfiniteQuery(options?: {
  pageSize?: number
  interest?: ProfileInterest
  enabled?: boolean
}) {
  const request = useRequest()
  const pageSize = options?.pageSize ?? RECOMMENDATIONS_DEFAULT_PAGE_SIZE
  const interest = options?.interest
  const enabled = options?.enabled ?? true

  return useInfiniteQuery({
    queryKey: [USERS_RECOMMENDATIONS, pageSize, interest ?? 'all'],
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        page: pageParam.page,
        pageSize: pageParam.pageSize,
      }
      if (pageParam.interest) params.interest = pageParam.interest

      const { data } = await request.get<unknown>('/users/recommendations', {
        params,
      })
      return normalizeRecommendationsMemberPage(unwrapEnvelope(data), {
        page: pageParam.page,
        pageSize: pageParam.pageSize,
      })
    },
    initialPageParam: { page: 1, pageSize, interest } as RecommendationsPageParam,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      if (!lastPage.hasNext) return undefined
      return {
        ...lastPageParam,
        page: lastPageParam.page + 1,
      }
    },
    enabled,
  })
}

/** @deprecated Prefer `useUsersRecommendationsInfiniteQuery` or preview hook */
export function useUsersRecommendationsQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [USERS_RECOMMENDATIONS, 'all'],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/recommendations', {
        params: { page: 1, pageSize: 100 },
      })
      return normalizeRecommendationsMemberPage(unwrapEnvelope(data), {
        page: 1,
        pageSize: 100,
      }).items
    },
    enabled,
  })
}

export function useUsersRecommendationsPreviewQuery(options?: {
  /** Sent as `pageSize` on `GET /users/recommendations` */
  pageSize?: number
  /** @deprecated Use `pageSize` */
  limit?: number
  enabled?: boolean
}) {
  const request = useRequest()
  const pageSize = options?.pageSize ?? options?.limit ?? 3

  return useQuery({
    queryKey: [USERS_RECOMMENDATIONS, 'preview', pageSize],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/recommendations', {
        params: { page: 1, pageSize },
      })
      return normalizeRecommendationsPreview(unwrapEnvelope(data), {
        page: 1,
        pageSize,
      })
    },
    enabled: options?.enabled ?? true,
  })
}

export function useUsersSearchQuery(query: string, enabled: boolean) {
  const request = useRequest()
  const q = query.trim()

  return useQuery({
    queryKey: [USERS_MEMBER_SEARCH, q],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/search', {
        params: { q },
      })
      return extractMemberList(unwrapEnvelope(data))
    },
    enabled: enabled && q.length >= 2,
  })
}

export function useRecentSearchesQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [USERS_RECENT_SEARCHES],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/recent-searches')
      return extractMemberList(unwrapEnvelope(data))
    },
  })
}

export function useClearRecentSearchesMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.delete('/users/recent-searches')
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [USERS_RECENT_SEARCHES] })
    },
  })
}

export function useRemoveRecentSearchMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await request.delete(`/users/recent-searches/${encodeURIComponent(id)}`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [USERS_RECENT_SEARCHES] })
    },
  })
}

export type {
  SisterProfile,
  NearbyMemberPage,
  RecommendationsMemberPage,
  RecommendationsPreview,
}