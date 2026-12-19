import type { QueryClient } from '@tanstack/react-query'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

import type { AuthResponse, AuthUser } from '@/types/auth'
import { applyAuthSession } from '@/lib/auth/session'
import { resolvePostAuthRoute } from '@/lib/auth/post-auth'

export async function applyAuthAndNavigate(
  auth: AuthResponse,
  router: AppRouterInstance,
  queryClient: QueryClient,
  nextPath?: string | null,
) {
  await applyAuthSession(auth, queryClient)
  navigateForUser(router, auth.user, nextPath)
}

export function navigateForUser(
  router: AppRouterInstance,
  user: AuthUser,
  nextPath?: string | null,
) {
  const route = resolvePostAuthRoute(user)

  if (route.kind === 'verify-account') {
    const next = nextPath?.startsWith('/') ? nextPath : undefined
    router.push(next ? `/verify-account?next=${encodeURIComponent(next)}` : '/verify-account')
    return
  }

  if (route.kind === 'onboarding') {
    const params = new URLSearchParams()
    params.set('step', route.step)
    if (nextPath?.startsWith('/')) {
      params.set('next', nextPath)
    }
    router.push(`/onboarding?${params.toString()}`)
    return
  }

  router.push(nextPath?.startsWith('/') ? nextPath : '/home')
}