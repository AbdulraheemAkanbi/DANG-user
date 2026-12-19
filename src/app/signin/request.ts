'use client'

import { unregisterPushTokenWithRequest } from '@/app/(app)/profile/api-requests/users/push-tokens'
import { AUTH_SESSION } from '@/constant/api-constant'
import { applyAuthAndNavigate } from '@/lib/auth/navigate-after-auth'
import { completeAuthLogout } from '@/lib/auth/session'
import { getRefreshToken } from '@/lib/auth/token-store'
import { postPublic, useRequest } from '@/hooks/use-request'
import { useAuthSessionContext } from '@/components/auth/auth-session-provider'
import type {
  AuthResponse,
  AuthUser,
  CompleteTwoFactorLoginBody,
  GoogleOAuthBody,
  LoginBody,
  LogoutBody,
  TwoFactorLoginResendBody,
} from '@/types/auth'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter, useSearchParams } from 'next/navigation'

export function useSignInMutation() {
  return useMutation({
    mutationFn: async (body: LoginBody) => {
      const { data } = await postPublic<AuthResponse>('/auth/login', body)
      return data
    },
  })
}

export function useCompleteTwoFactorLoginMutation() {
  return useMutation({
    mutationFn: async (body: CompleteTwoFactorLoginBody) => {
      const { data } = await postPublic<AuthResponse>('/auth/login/2fa', body)
      return data
    },
  })
}

export function useResendTwoFactorLoginMutation() {
  return useMutation({
    mutationFn: async (body: TwoFactorLoginResendBody) => {
      const { data } = await postPublic<{ challengeToken?: string }>(
        '/auth/login/2fa/resend',
        body,
      )
      return data
    },
  })
}

export function useGoogleSignInMutation() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: GoogleOAuthBody) => {
      const { data } = await postPublic<AuthResponse>(
        '/auth/oauth/google',
        body,
      )
      return data
    },
    onSuccess: async (auth) => {
      await applyAuthAndNavigate(
        auth,
        router,
        queryClient,
        searchParams.get('next'),
      )
    },
  })
}

export function useLogoutMutation() {
  const router = useRouter()
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (allSessions?: boolean) => {
      await unregisterPushTokenWithRequest(request)
      const refreshToken = getRefreshToken()
      if (!refreshToken) {
        return
      }
      const body: LogoutBody = {
        refreshToken,
        allSessions: allSessions ?? false,
      }
      await request.post('/auth/logout', body)
    },
    onSettled: async () => {
      await completeAuthLogout(queryClient, router)
    },
  })
}

export function useAuthSession() {
  const request = useRequest()
  const { hasAccessToken, sessionVersion } = useAuthSessionContext()

  return useQuery({
    queryKey: [AUTH_SESSION, sessionVersion],
    queryFn: async () => {
      const { data } = await request.get<AuthUser>('/users/me')
      return data
    },
    enabled: hasAccessToken,
    staleTime: 60_000,
  })
}