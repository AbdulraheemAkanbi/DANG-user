import { getApps, initializeApp } from 'firebase/app'
import { getMessaging, getToken, isSupported } from 'firebase/messaging'

import {
  getFirebaseVapidKey,
  getFirebaseWebConfig,
  isFirebasePushConfigured,
} from '@/lib/firebase/config'

const FCM_SW_PATH = '/firebase-messaging-sw.js'
const FCM_TOKEN_TIMEOUT_MS = 12_000

async function registerMessagingServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null
  }
  try {
    const registration = await navigator.serviceWorker.register(FCM_SW_PATH)
    return registration
  } catch {
    return null
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`${label} timed out`))
    }, ms)
    promise.then(
      (value) => {
        window.clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        window.clearTimeout(timer)
        reject(error)
      },
    )
  })
}

function getFirebaseApp() {
  const config = getFirebaseWebConfig()
  if (!config) return null
  const existing = getApps()
  if (existing.length > 0) return existing[0]
  return initializeApp(config)
}

export async function fetchFcmTokenIfGranted(): Promise<string | null> {
  if (!isFirebasePushConfigured()) return null
  if (typeof window === 'undefined' || !('Notification' in window)) return null
  if (Notification.permission !== 'granted') return null

  const supported = await isSupported()
  if (!supported) return null

  const vapidKey = getFirebaseVapidKey()
  const app = getFirebaseApp()
  if (!vapidKey || !app) return null

  try {
    const registration = await registerMessagingServiceWorker()
    const messaging = getMessaging(app)
    const token = await withTimeout(
      getToken(messaging, {
        vapidKey,
        ...(registration ? { serviceWorkerRegistration: registration } : {}),
      }),
      FCM_TOKEN_TIMEOUT_MS,
      'FCM token',
    )
    return token || null
  } catch {
    return null
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied'
  }
  if (Notification.permission !== 'default') {
    return Notification.permission
  }
  return Notification.requestPermission()
}