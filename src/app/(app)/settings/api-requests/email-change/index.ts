'use client'

import { AUTH_SESSION } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type {
  RequestEmailChangeBody,
  VerifyEmailChangeBody,
} from '@/types/auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useRequestEmailChangeMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (body: RequestEmailChangeBody) => {
      await request.post('/auth/email/change', body)
    },
  })
}

export function useVerifyEmailChangeMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: VerifyEmailChangeBody) => {
      await request.post('/auth/email/change/verify', body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
    },
  })
}