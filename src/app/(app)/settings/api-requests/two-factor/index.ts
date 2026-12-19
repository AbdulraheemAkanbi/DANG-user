'use client'

import { AUTH_SESSION, AUTH_TWO_FACTOR } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeBackupCodes,
  normalizeTwoFactorSetup,
  normalizeTwoFactorStatus,
  type TwoFactorMethod,
  type TwoFactorSetupResult,
  type TwoFactorStatus,
} from '@/lib/auth/two-factor'
import type {
  StartTwoFactorBody,
  TwoFactorCodeBody,
  TwoFactorPasswordBody,
} from '@/types/auth'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useTwoFactorStatusQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [AUTH_TWO_FACTOR],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/auth/2fa')
      return normalizeTwoFactorStatus(data)
    },
  })
}

export function useStartTwoFactorSetupMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (body: StartTwoFactorBody) => {
      const { data } = await request.post<unknown>('/auth/2fa/setup', body)
      return normalizeTwoFactorSetup(data, body.method)
    },
  })
}

export function useEnableTwoFactorMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: TwoFactorCodeBody) => {
      const { data } = await request.post<unknown>('/auth/2fa/enable', body)
      return { backupCodes: normalizeBackupCodes(data) }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_TWO_FACTOR] })
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
    },
  })
}

export function useDisableTwoFactorMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: TwoFactorPasswordBody) => {
      await request.post('/auth/2fa/disable', body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_TWO_FACTOR] })
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
    },
  })
}

export function useRegenerateBackupCodesMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: TwoFactorPasswordBody) => {
      const { data } = await request.post<unknown>(
        '/auth/2fa/backup-codes',
        body,
      )
      return { backupCodes: normalizeBackupCodes(data) }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_TWO_FACTOR] })
    },
  })
}

export type { TwoFactorMethod, TwoFactorSetupResult, TwoFactorStatus }