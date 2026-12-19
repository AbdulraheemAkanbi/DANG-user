'use client'

import { AUTH_SESSION, USER_ONBOARDING } from '@/constant/api-constant'
import { normalizeOnboardingStatus } from '@/lib/auth/onboarding-api'
import { useRequest } from '@/hooks/use-request'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCookie } from 'cookies-next'

import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'

export function useOnboardingStatusQuery(enabled = true) {
  const request = useRequest()
  const hasToken = Boolean(getCookie(AUTH_ACCESS_COOKIE))

  return useQuery({
    queryKey: [USER_ONBOARDING],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/me/onboarding')
      return normalizeOnboardingStatus(data)
    },
    enabled: hasToken && enabled,
    staleTime: 30_000,
  })
}

export function useAdvanceOnboardingMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post('/users/me/onboarding/advance')
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [USER_ONBOARDING] }),
        queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] }),
      ])
    },
  })
}