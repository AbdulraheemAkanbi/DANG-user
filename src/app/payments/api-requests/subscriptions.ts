'use client'

import { useRequest } from '@/hooks/use-request'
import type { InitializeSubscriptionPayload } from '@/lib/payments/subscription-checkout'
import { useMutation } from '@tanstack/react-query'

export function useInitializeSubscriptionMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (payload: InitializeSubscriptionPayload) => {
      const { data } = await request.post<unknown>(
        '/payments/subscriptions',
        payload,
      )
      return data
    },
  })
}