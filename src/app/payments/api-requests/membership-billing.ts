'use client'

import axios from 'axios'

import {
  PAYMENTS_CARDS,
  PAYMENTS_ME,
  PAYMENTS_SUBSCRIPTION_ME,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeMemberSubscription,
  normalizePaymentHistory,
  normalizeSavedPaymentCards,
  type MemberSubscription,
} from '@/lib/payments/membership-billing'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useMySubscriptionQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [PAYMENTS_SUBSCRIPTION_ME],
    queryFn: async () => {
      try {
        const { data } = await request.get<unknown>('/payments/subscriptions/me')
        return normalizeMemberSubscription(data)
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return null
        }
        throw error
      }
    },
  })
}

export function useSavedPaymentCardsQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [PAYMENTS_CARDS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/payments/cards')
      return normalizeSavedPaymentCards(data)
    },
  })
}

export function usePaymentHistoryQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [PAYMENTS_ME],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/payments/me', {
        params: { kind: 'MEMBERSHIP' },
      })
      return normalizePaymentHistory(data)
    },
  })
}

async function invalidateBillingQueries(queryClient: ReturnType<typeof useQueryClient>) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [PAYMENTS_SUBSCRIPTION_ME] }),
    queryClient.invalidateQueries({ queryKey: [PAYMENTS_ME] }),
    queryClient.invalidateQueries({ queryKey: [PAYMENTS_CARDS] }),
  ])
}

export function useCancelSubscriptionMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.patch('/payments/subscriptions/me/cancel')
    },
    onSuccess: async () => {
      await invalidateBillingQueries(queryClient)
    },
  })
}

export type PauseSubscriptionPayload = {
  months?: 1 | 2 | 3
}

export function usePauseSubscriptionMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: PauseSubscriptionPayload = {}) => {
      const body =
        payload.months != null ? { months: payload.months } : {}
      await request.patch('/payments/subscriptions/me/pause', body)
    },
    onSuccess: async () => {
      await invalidateBillingQueries(queryClient)
    },
  })
}

export function useResumeSubscriptionMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.patch('/payments/subscriptions/me/resume')
    },
    onSuccess: async () => {
      await invalidateBillingQueries(queryClient)
    },
  })
}

export function useSetDefaultPaymentCardMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (cardId: string) => {
      await request.patch(`/payments/cards/${cardId}/default`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [PAYMENTS_CARDS] })
    },
  })
}

export function useDeletePaymentCardMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (cardId: string) => {
      await request.delete(`/payments/cards/${cardId}`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [PAYMENTS_CARDS] })
    },
  })
}

export function useDownloadReceiptsCsvMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      const response = await request.get<Blob>('/payments/me/receipts.csv', {
        responseType: 'blob',
      })
      return response.data
    },
  })
}

export function subscriptionHubBadge(
  subscription: MemberSubscription | null | undefined,
): { label: string; className: string } | undefined {
  if (!subscription) return undefined
  if (subscription.status === 'active') {
    return { label: 'Active', className: 'bg-emerald-50 text-emerald-700' }
  }
  if (subscription.status === 'paused') {
    return { label: 'Paused', className: 'bg-amber-50 text-amber-700' }
  }
  if (subscription.status === 'canceling') {
    return { label: 'Ending', className: 'bg-amber-50 text-amber-700' }
  }
  return undefined
}