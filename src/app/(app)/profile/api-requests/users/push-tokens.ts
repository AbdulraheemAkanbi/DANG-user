'use client'

import type { AxiosInstance } from 'axios'

import { useRequest } from '@/hooks/use-request'
import {
  clearRegisteredPushToken,
  getRegisteredPushToken,
  setRegisteredPushToken,
} from '@/lib/push/push-token-storage'
import { useMutation } from '@tanstack/react-query'

export type RegisterPushTokenBody = {
  token: string
  platform: 'WEB'
}

export function useRegisterPushTokenMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (body: RegisterPushTokenBody) => {
      await request.post('/users/me/push-tokens', body)
      setRegisteredPushToken(body.token)
    },
  })
}

export async function unregisterPushTokenWithRequest(request: AxiosInstance) {
  const token = getRegisteredPushToken()
  if (!token) return
  try {
    await request.delete(
      `/users/me/push-tokens/${encodeURIComponent(token)}`,
    )
  } catch {
    // device may already be logged out
  } finally {
    clearRegisteredPushToken()
  }
}