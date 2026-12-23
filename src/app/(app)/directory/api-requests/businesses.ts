'use client'

import {
  DIRECTORY_BUSINESS,
  DIRECTORY_BUSINESS_INSIGHTS,
  DIRECTORY_BUSINESS_MINE,
  DIRECTORY_BUSINESSES,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  businessUpsertBody,
  normalizeDirectoryBusiness,
  normalizeDirectoryBusinessInsights,
  normalizeDirectoryBusinessesPage,
} from '@/lib/directory/business-normalize'
import type {
  DirectoryBusiness,
  DirectoryBusinessInsights,
  DirectoryBusinessUpsertInput,
  DirectoryBusinessesPage,
} from '@/types/directory-business'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

export function useMyBusinessesQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [DIRECTORY_BUSINESS_MINE],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/directory/businesses/mine')
      return normalizeDirectoryBusinessesPage(unwrapEnvelope(data), 1, 50).items
    },
    enabled,
  })
}

export function useOwnerBusinessesQuery(ownerId: string | null, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [DIRECTORY_BUSINESSES, 'owner', ownerId],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/directory/businesses', {
        params: { ownerId, page: 1, pageSize: 20 },
      })
      const page = normalizeDirectoryBusinessesPage(unwrapEnvelope(data), 1, 20)
      return page.items.filter((b) => !b.archived && b.showOnProfile)
    },
    enabled: Boolean(ownerId) && enabled,
  })
}

export function useDirectoryBusinessQuery(
  businessId: string | null,
  enabled = true,
) {
  const request = useRequest()

  return useQuery({
    queryKey: [DIRECTORY_BUSINESS, businessId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/directory/businesses/${businessId}`,
      )
      const row = normalizeDirectoryBusiness(unwrapEnvelope(data))
      if (!row) throw new Error('Business not found')
      return row
    },
    enabled: Boolean(businessId) && enabled,
  })
}

export function useDirectoryBusinessInsightsQuery(
  businessId: string | null,
  enabled = true,
) {
  const request = useRequest()

  return useQuery({
    queryKey: [DIRECTORY_BUSINESS_INSIGHTS, businessId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/directory/businesses/${businessId}/insights`,
      )
      return normalizeDirectoryBusinessInsights(unwrapEnvelope(data))
    },
    enabled: Boolean(businessId) && enabled,
  })
}

function invalidateBusinessLists(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: [DIRECTORY_BUSINESS_MINE] })
  void queryClient.invalidateQueries({ queryKey: [DIRECTORY_BUSINESSES] })
}

export function useCreateBusinessMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: DirectoryBusinessUpsertInput) => {
      const { data } = await request.post<unknown>(
        '/directory/businesses',
        businessUpsertBody(input),
      )
      const row = normalizeDirectoryBusiness(unwrapEnvelope(data))
      if (!row) throw new Error('Could not create business')
      return row
    },
    onSuccess: () => invalidateBusinessLists(queryClient),
  })
}

export function useUpdateBusinessMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      businessId,
      input,
    }: {
      businessId: string
      input: DirectoryBusinessUpsertInput
    }) => {
      const { data } = await request.patch<unknown>(
        `/directory/businesses/${businessId}`,
        businessUpsertBody(input),
      )
      const row = normalizeDirectoryBusiness(unwrapEnvelope(data))
      if (!row) throw new Error('Could not update business')
      return row
    },
    onSuccess: (row) => {
      invalidateBusinessLists(queryClient)
      queryClient.setQueryData([DIRECTORY_BUSINESS, row.id], row)
    },
  })
}

export function useArchiveBusinessMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (businessId: string) => {
      await request.post(`/directory/businesses/${businessId}/archive`)
    },
    onSuccess: () => invalidateBusinessLists(queryClient),
  })
}

export function useRestoreBusinessMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (businessId: string) => {
      await request.post(`/directory/businesses/${businessId}/restore`)
    },
    onSuccess: () => invalidateBusinessLists(queryClient),
  })
}

export function useDeleteBusinessMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (businessId: string) => {
      await request.delete(`/directory/businesses/${businessId}`)
    },
    onSuccess: () => invalidateBusinessLists(queryClient),
  })
}

export function useSaveBusinessMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (businessId: string) => {
      await request.post(`/directory/businesses/${businessId}/save`)
    },
  })
}

export type { DirectoryBusiness, DirectoryBusinessInsights, DirectoryBusinessesPage }