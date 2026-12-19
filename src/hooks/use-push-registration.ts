'use client'

import * as React from 'react'
import { getCookie } from 'cookies-next'

import { useRegisterPushTokenMutation } from '@/app/(app)/profile/api-requests/users/push-tokens'
import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'
import { isFirebasePushConfigured } from '@/lib/firebase/config'
import {
  fetchFcmTokenIfGranted,
  requestNotificationPermission,
} from '@/lib/push/fcm-token'
import { getRegisteredPushToken } from '@/lib/push/push-token-storage'

export function usePushRegistration() {
  const registerPush = useRegisterPushTokenMutation()
  const syncingRef = React.useRef(false)

  const syncToken = React.useCallback(
    async (options?: { requestPermission?: boolean }) => {
      if (!isFirebasePushConfigured()) return null
      if (syncingRef.current) return null
      if (!getCookie(AUTH_ACCESS_COOKIE)) return null

      if (options?.requestPermission) {
        const permission = await requestNotificationPermission()
        if (permission !== 'granted') return null
      }

      const token = await fetchFcmTokenIfGranted()
      if (!token) return null

      const registered = getRegisteredPushToken()
      if (registered === token) return token

      syncingRef.current = true
      try {
        await registerPush.mutateAsync({ token, platform: 'WEB' })
        return token
      } catch {
        return null
      } finally {
        syncingRef.current = false
      }
    },
    [registerPush],
  )

  return {
    syncToken,
    isRegistering: registerPush.isPending,
    isConfigured: isFirebasePushConfigured(),
  }
}