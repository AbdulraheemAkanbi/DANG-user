'use client'

import type { AuthData } from '@/components/auth/types'
import { postPublic } from '@/hooks/use-request'
import { toE164Phone } from '@/lib/auth/phone'
import {
  applyAuthSession,
  clearAuthSession,
} from '@/lib/auth/session'
import type { AuthResponse } from '@/types/auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'

const TERMS_VERSION = '2024-12'

export function useSendPhoneOtpMutation() {
  return useMutation({
    mutationFn: async (data: AuthData) => {
      const phone = toE164Phone(data)
      await postPublic('/auth/otp/send', {
        phone,
        channel: 'sms',
      })
    },
  })
}

export function useVerifyPhoneOtpMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ data, code }: { data: AuthData, code: string }) => {
      await clearAuthSession()
      const displayName = `${data.firstName.trim()} ${data.lastName.trim()}`.trim()
      const { data: auth } = await postPublic<AuthResponse>('/auth/otp/verify', {
        phone: toE164Phone(data),
        code,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        password: data.password,
        termsVersion: TERMS_VERSION,
        displayName,
      })
      return auth
    },
    onSuccess: async (auth) => {
      await applyAuthSession(auth, queryClient)
    },
  })
}