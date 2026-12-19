'use client'

import { PAYMENT_TIERS } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizePaymentTiers } from '@/lib/payments/tiers'
import { useQuery } from '@tanstack/react-query'

export function usePaymentTiersQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [PAYMENT_TIERS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/payments/tiers')
      return normalizePaymentTiers(data)
    },
    enabled,
    staleTime: 5 * 60_000,
  })
}