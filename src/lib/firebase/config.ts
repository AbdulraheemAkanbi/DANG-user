import { env } from '@/env.mjs'

export type FirebaseWebConfig = {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
  measurementId?: string
}

export function getFirebaseWebConfig(): FirebaseWebConfig | null {
  const apiKey = env.NEXT_PUBLIC_FIREBASE_API_KEY
  const projectId = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const messagingSenderId = env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
  const appId = env.NEXT_PUBLIC_FIREBASE_APP_ID
  const authDomain = env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  const storageBucket = env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET

  if (!apiKey || !projectId || !messagingSenderId || !appId) {
    return null
  }

  return {
    apiKey,
    authDomain: authDomain || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: storageBucket || `${projectId}.appspot.com`,
    messagingSenderId,
    appId,
    measurementId: env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
  }
}

export function getFirebaseVapidKey(): string | null {
  const key = env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
  return key?.trim() ? key.trim() : null
}

export function isFirebasePushConfigured() {
  return Boolean(getFirebaseWebConfig() && getFirebaseVapidKey())
}