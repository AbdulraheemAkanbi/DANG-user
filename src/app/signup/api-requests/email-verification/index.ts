'use client'

import { AUTH_SESSION } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { EmailVerifyResendResponse } from '@/types/auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useVerifyEmailMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (code: string) => {
      await request.post('/auth/email/verify', { code })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
    },
  })
}

export function useResendEmailVerificationMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      const { data } = await request.post<EmailVerifyResendResponse>(
        '/auth/email/verify/resend',
      )
      return data
    },
  })
}