'use client'

import * as React from 'react'

import { Button } from '@/components/ui/button'
import { usePushRegistration } from '@/hooks/use-push-registration'

export function NotificationsEnableBanner() {
  const { syncToken, isConfigured, isRegistering } = usePushRegistration()
  const [permission, setPermission] = React.useState<NotificationPermission>('default')
  const [dismissed, setDismissed] = React.useState(false)

  React.useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    setPermission(Notification.permission)
  }, [])

  if (!isConfigured || dismissed) return null
  if (permission === 'granted' || permission === 'denied') return null

  return (
    <div className="mb-4 rounded-2xl border border-primary-200 bg-primary-50 p-4">
      <p className="text-sm font-bold text-neutral-black">Browser notifications</p>
      <p className="mt-1 text-sm text-neutral-secondary">
        Get alerts for follows, mentions, and events even when Dang is in the background.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="brand"
          size="sm"
          className="rounded-full"
          disabled={isRegistering}
          onClick={async () => {
            await syncToken({ requestPermission: true })
            if (typeof window !== 'undefined' && 'Notification' in window) {
              setPermission(Notification.permission)
            }
          }}
        >
          {isRegistering ? 'Enabling…' : 'Enable notifications'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setDismissed(true)}
        >
          Not now
        </Button>
      </div>
    </div>
  )
}