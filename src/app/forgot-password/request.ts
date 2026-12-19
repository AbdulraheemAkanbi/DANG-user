'use client'

import { postPublic } from '@/hooks/use-request'
import type {
  CheckResetCodeBody,
  CheckResetCodeResponse,
  PasswordResetAcceptedResponse,
  PasswordResetBody,
  PasswordResetCompleteResponse,
  PasswordResetRequestBody,
} from '@/types/auth'
import { useMutation } from '@tanstack/react-query'

export function useRequestPasswordResetMutation() {
  return useMutation({
    mutationFn: async (body: PasswordResetRequestBody) => {
      const { data } = await postPublic<PasswordResetAcceptedResponse>(
        '/auth/password/reset-request',
        body,
      )
      return data
    },
  })
}

export function useCheckResetCodeMutation() {
  return useMutation({
    mutationFn: async (body: CheckResetCodeBody) => {
      const { data } = await postPublic<CheckResetCodeResponse>(
        '/auth/password/reset/check',
        body,
      )
      return data
    },
  })
}

export function useCompletePasswordResetMutation() {
  return useMutation({
    mutationFn: async (body: PasswordResetBody) => {
      const { data } = await postPublic<PasswordResetCompleteResponse>(
        '/auth/password/reset',
        body,
      )
      return data
    },
  })
}