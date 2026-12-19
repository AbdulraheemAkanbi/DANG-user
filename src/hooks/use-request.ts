'use client'

import type { AxiosInstance, AxiosRequestConfig } from 'axios'
import axios from 'axios'

import { unwrapAuthResponse } from '@/lib/auth/unwrap-auth-response'
import {
  clearAuthSession,
  persistAuthSession,
  redirectToSignIn,
} from '@/lib/auth/session'
import {
  getAccessToken,
  getRefreshToken,
  syncAuthTokensFromCookies,
} from '@/lib/auth/token-store'

const API_TIMEOUT_MS = 25_000

function apiBaseUrl() {
  return process.env.API_BASE_URL ?? ''
}

const publicHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  platform: 'web',
} as const

/** Unauthenticated calls (register, login, refresh, public OTP). */
export function postPublic<T>(path: string, body: unknown) {
  return axios.post<T>(`${apiBaseUrl()}${path}`, body, {
    timeout: API_TIMEOUT_MS,
    headers: publicHeaders,
  })
}

let refreshInFlight: Promise<boolean> | null = null

async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    try {
      const refreshToken = getRefreshToken()
      if (!refreshToken) return false

      const { data } = await postPublic<unknown>('/auth/token/refresh', {
        refreshToken,
      })
      const auth = unwrapAuthResponse(data)
      await persistAuthSession(auth)
      return true
    } catch {
      return false
    } finally {
      refreshInFlight = null
    }
  })()

  return refreshInFlight
}

let apiClient: AxiosInstance | null = null

function createApiClient() {
  const client = axios.create({
    baseURL: apiBaseUrl(),
    timeout: API_TIMEOUT_MS,
    headers: publicHeaders,
  })

  client.interceptors.request.use((config) => {
    syncAuthTokensFromCookies()
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    } else {
      delete config.headers.Authorization
    }
    return config
  })

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as AxiosRequestConfig & {
        _isRetry?: boolean
      }

      const status = error.response?.status
      const url = String(originalRequest?.url ?? '')

      if (
        status === 401
        && originalRequest
        && !originalRequest._isRetry
        && !url.includes('/auth/token/refresh')
        && getRefreshToken()
      ) {
        originalRequest._isRetry = true
        const refreshed = await refreshAccessToken()
        if (refreshed) {
          return client.request(originalRequest)
        }
        if (typeof window !== 'undefined') {
          await clearAuthSession()
          redirectToSignIn()
        }
        return Promise.reject(error)
      }

      if (
        status === 401
        && typeof window !== 'undefined'
        && getRefreshToken()
        && originalRequest?._isRetry
      ) {
        await clearAuthSession()
        redirectToSignIn()
      }

      return Promise.reject(error)
    },
  )

  return client
}

export function getApiClient(): AxiosInstance {
  if (!apiClient) {
    apiClient = createApiClient()
  }
  return apiClient
}

export function useRequest(): AxiosInstance {
  return getApiClient()
}