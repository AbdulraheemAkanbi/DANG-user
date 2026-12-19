'use client'

import { AUTH_SESSION } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type {
  RequestPhoneChangeBody,
  VerifyPhoneChangeBody,
} from '@/types/auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useRequestPhoneChangeMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (body: RequestPhoneChangeBody) => {
      await request.post('/auth/phone/change/send-otp', body)
    },
  })
}

export function useVerifyPhoneChangeMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: VerifyPhoneChangeBody) => {
      await request.post('/auth/phone/change/verify-otp', body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
    },
  })
}