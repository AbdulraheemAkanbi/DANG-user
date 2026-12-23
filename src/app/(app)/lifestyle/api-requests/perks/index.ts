'use client'

import {
  PERKS_DISCOUNT,
  PERKS_DROPS,
  PERKS_PURCHASE_LINK,
  PERKS_TESTER_APPLICATIONS,
  PERKS_TESTER_FEEDBACK,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeMemberDiscount,
  normalizePerksDropsPage,
  normalizePurchaseLink,
  normalizeTesterApplicationList,
  normalizeQuote,
} from '@/lib/perks/normalize'
import type { ApplyTesterBody, SubmitTesterFeedbackBody } from '@/types/perks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function usePerksDropsQuery(page = 1, pageSize = 20) {
  const request = useRequest()
  const safePage = Math.max(1, page)
  const safePageSize = Math.max(1, pageSize)

  return useQuery({
    queryKey: [PERKS_DROPS, safePage, safePageSize],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/perks/drops', {
        params: { page: safePage, pageSize: safePageSize },
      })
      return normalizePerksDropsPage(data, safePage, safePageSize)
    },
  })
}

export function useMemberDiscountQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [PERKS_DISCOUNT],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/perks/discount/me')
      return normalizeMemberDiscount(data)
    },
  })
}

export function useMyTesterApplicationsQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [PERKS_TESTER_APPLICATIONS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/perks/testers/me')
      return normalizeTesterApplicationList(data)
    },
  })
}

export function usePurchaseLinkQuery(dropId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [PERKS_PURCHASE_LINK, dropId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/perks/drops/${dropId}/purchase-link`,
      )
      return normalizePurchaseLink(data)
    },
    enabled: Boolean(dropId),
  })
}

export function useTesterFeedbackListQuery(applicationId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [PERKS_TESTER_FEEDBACK, applicationId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/perks/testers/${applicationId}/feedback`,
      )
      const list = Array.isArray(data)
        ? data
        : data && typeof data === 'object'
          && Array.isArray((data as { items?: unknown }).items)
          ? (data as { items: unknown[] }).items
          : []
      return list
        .map((item, index) => normalizeQuote(item, index))
        .filter((q) => q !== null)
    },
    enabled: Boolean(applicationId),
  })
}

export function useApplyTesterMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: ApplyTesterBody) => {
      await request.post('/perks/testers/apply', body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [PERKS_DROPS] })
      await queryClient.invalidateQueries({ queryKey: [PERKS_TESTER_APPLICATIONS] })
    },
  })
}

export function useSubmitTesterFeedbackMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      applicationId,
      body,
    }: {
      applicationId: string
      body: SubmitTesterFeedbackBody
    }) => {
      await request.post(`/perks/testers/${applicationId}/feedback`, body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [PERKS_TESTER_APPLICATIONS] })
      await queryClient.invalidateQueries({ queryKey: [PERKS_DROPS] })
    },
  })
}