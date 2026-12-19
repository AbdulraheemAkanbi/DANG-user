'use client'

import { USERS_DIRECTORY } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizeOffsetMemberPage } from '@/lib/sisters/normalize'
import type { ProfileInterest } from '@/types/auth'
import { useInfiniteQuery } from '@tanstack/react-query'

type DirectoryPageParam = {
  limit: number
  offset: number
  interest?: ProfileInterest
  city?: string
  industry?: string
  businessStage?: string
}

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

export function useUsersDirectoryInfiniteQuery(options?: {
  interest?: ProfileInterest
  city?: string
  industry?: string
  businessStage?: string
  limit?: number
}) {
  const request = useRequest()
  const limit = options?.limit ?? 20

  return useInfiniteQuery({
    queryKey: [
      USERS_DIRECTORY,
      options?.interest,
      options?.city,
      options?.industry,
      options?.businessStage,
      limit,
    ],
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: pageParam.limit,
        offset: pageParam.offset,
      }
      if (pageParam.interest) params.interest = pageParam.interest
      if (pageParam.city?.trim()) params.city = pageParam.city.trim()
      if (pageParam.industry?.trim()) params.industry = pageParam.industry.trim()
      if (pageParam.businessStage?.trim()) {
        params.businessStage = pageParam.businessStage.trim()
      }

      const { data } = await request.get<unknown>('/users/directory', { params })
      return normalizeOffsetMemberPage(unwrapEnvelope(data), {
        limit: pageParam.limit,
        offset: pageParam.offset,
      })
    },
    initialPageParam: {
      limit,
      offset: 0,
      interest: options?.interest,
      city: options?.city,
      industry: options?.industry,
      businessStage: options?.businessStage,
    } as DirectoryPageParam,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      if (!lastPage.hasMore || lastPage.nextOffset == null) return undefined
      return {
        ...lastPageParam,
        offset: lastPage.nextOffset,
      }
    },
  })
}