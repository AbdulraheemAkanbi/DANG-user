import { deleteCookie, setCookie } from 'cookies-next'
import type { QueryClient } from '@tanstack/react-query'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

import { AUTH_SESSION } from '@/constant/api-constant'
import {
  AUTH_ACCESS_COOKIE,
  AUTH_COOKIE_OPTIONS,
  AUTH_REFRESH_COOKIE,
} from '@/lib/auth/cookies'
import { setAuthTokens } from '@/lib/auth/token-store'
import type { AuthResponse } from '@/types/auth'

export async function persistAuthSession(auth: AuthResponse) {
  await setCookie(AUTH_ACCESS_COOKIE, auth.accessToken, AUTH_COOKIE_OPTIONS)
  await setCookie(AUTH_REFRESH_COOKIE, auth.refreshToken, AUTH_COOKIE_OPTIONS)
  setAuthTokens(auth.accessToken, auth.refreshToken)
}

/** After login/register/oauth — store tokens (and optional cached user). */
export async function applyAuthSession(
  auth: AuthResponse,
  queryClient?: QueryClient,
) {
  await persistAuthSession(auth)
  if (queryClient) {
    queryClient.setQueryData([AUTH_SESSION], auth.user)
  }
}

export async function completeAuthLogin(
  auth: AuthResponse,
  queryClient: QueryClient,
  router: AppRouterInstance,
) {
  await applyAuthSession(auth, queryClient)
  router.push('/home')
}

export async function clearAuthSession() {
  await deleteCookie(AUTH_ACCESS_COOKIE, { path: '/' })
  await deleteCookie(AUTH_REFRESH_COOKIE, { path: '/' })
  setAuthTokens(null, null)
}

export async function completeAuthLogout(
  queryClient: QueryClient,
  router: AppRouterInstance,
) {
  await clearAuthSession()
  queryClient.removeQueries({ queryKey: [AUTH_SESSION] })
  router.push('/signin')
}

export function redirectToSignIn() {
  if (typeof window === 'undefined') return
  const next = `${window.location.pathname}${window.location.search}`
  const params = new URLSearchParams()
  if (next && next !== '/signin') {
    params.set('next', next)
  }
  const query = params.toString()
  window.location.assign(query ? `/signin?${query}` : '/signin')
}