'use client'

import { AUTH_SESSION } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { AuthResponse } from '@/types/auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useSendMemberPhoneOtpMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (phone: string) => {
      await request.post('/auth/otp/send', {
        phone,
        channel: 'sms',
      })
    },
  })
}

export function useVerifyMemberPhoneOtpMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      phone,
      code,
    }: {
      phone: string
      code: string
    }) => {
      const { data } = await request.post<AuthResponse | { verified?: boolean }>(
        '/auth/otp/verify',
        { phone, code },
      )
      return data
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
    },
  })
}