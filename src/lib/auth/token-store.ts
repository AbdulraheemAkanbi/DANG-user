'use client'

import { getCookie } from 'cookies-next'

import { AUTH_ACCESS_COOKIE, AUTH_REFRESH_COOKIE } from '@/lib/auth/cookies'

let accessToken: string | null = null
let refreshToken: string | null = null

const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

export function subscribeAuthTokens(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Sync in-memory tokens from document cookies (initial load / other tabs). */
export function syncAuthTokensFromCookies() {
  if (typeof window === 'undefined') return
  const access = getCookie(AUTH_ACCESS_COOKIE)
  const refresh = getCookie(AUTH_REFRESH_COOKIE)
  accessToken = typeof access === 'string' && access ? access : null
  refreshToken = typeof refresh === 'string' && refresh ? refresh : null
}

export function getAccessToken() {
  if (accessToken) return accessToken
  if (typeof window !== 'undefined') {
    const cookie = getCookie(AUTH_ACCESS_COOKIE)
    if (typeof cookie === 'string' && cookie) return cookie
  }
  return null
}

export function getRefreshToken() {
  if (refreshToken) return refreshToken
  if (typeof window !== 'undefined') {
    const cookie = getCookie(AUTH_REFRESH_COOKIE)
    if (typeof cookie === 'string' && cookie) return cookie
  }
  return null
}

export function setAuthTokens(access: string | null, refresh: string | null) {
  accessToken = access
  refreshToken = refresh
  notify()
}

export function hasAccessToken() {
  return Boolean(getAccessToken())
}