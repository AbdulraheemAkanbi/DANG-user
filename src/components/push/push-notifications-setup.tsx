'use client'

import * as React from 'react'
import { getCookie } from 'cookies-next'

import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'
import { usePushRegistration } from '@/hooks/use-push-registration'

/** Registers FCM with the API when the member is signed in and permission is granted. */
export function PushNotificationsSetup() {
  const { syncToken, isConfigured } = usePushRegistration()

  React.useEffect(() => {
    if (!isConfigured) return

    const run = () => {
      if (!getCookie(AUTH_ACCESS_COOKIE)) return
      void syncToken()
    }

    run()

    const interval = window.setInterval(run, 30 * 60 * 1000)
    const onVisible = () => {
      if (!document.hidden) run()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [isConfigured, syncToken])

  return null
}