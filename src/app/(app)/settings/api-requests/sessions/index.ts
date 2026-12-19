'use client'

import { AUTH_SESSIONS } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizeSessionList } from '@/lib/auth/sessions'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useActiveSessionsQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [AUTH_SESSIONS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/auth/sessions')
      return normalizeSessionList(data)
    },
  })
}

export function useRevokeSessionMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (sessionId: string) => {
      await request.delete(`/auth/sessions/${sessionId}`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSIONS] })
    },
  })
}

export function useRevokeOtherSessionsMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post('/auth/sessions/revoke-others')
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSIONS] })
    },
  })
}