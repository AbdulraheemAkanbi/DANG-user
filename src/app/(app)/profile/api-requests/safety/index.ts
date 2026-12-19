'use client'

import {
  REPORT_REASONS,
  USER_FOLLOWERS,
  USER_FOLLOWING,
  USER_PUBLIC_PROFILE,
  USERS_BLOCKED,
  USERS_MEMBER_SEARCH,
  USERS_NEARBY,
  USERS_RECOMMENDATIONS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeBlockedUsers,
  normalizeReportReasons,
} from '@/lib/users/normalize'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

async function invalidateMemberSafetyQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  userId?: string,
) {
  const tasks = [
    queryClient.invalidateQueries({ queryKey: [USERS_BLOCKED] }),
    queryClient.invalidateQueries({ queryKey: [USERS_NEARBY] }),
    queryClient.invalidateQueries({ queryKey: [USERS_RECOMMENDATIONS] }),
    queryClient.invalidateQueries({ queryKey: [USERS_MEMBER_SEARCH] }),
    queryClient.invalidateQueries({ queryKey: [USER_FOLLOWERS] }),
    queryClient.invalidateQueries({ queryKey: [USER_FOLLOWING] }),
  ]
  if (userId) {
    tasks.push(
      queryClient.invalidateQueries({ queryKey: [USER_PUBLIC_PROFILE, userId] }),
    )
  }
  await Promise.all(tasks)
}

export function useBlockedUsersQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [USERS_BLOCKED],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/me/blocked')
      return normalizeBlockedUsers(unwrapEnvelope(data))
    },
  })
}

export function useReportReasonsQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [REPORT_REASONS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/report-reasons')
      const reasons = normalizeReportReasons(data)
      return reasons.length > 0 ? reasons : ['Something else']
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useBlockUserMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.post(`/users/${userId}/block`)
    },
    onSuccess: async (_data, userId) => {
      await invalidateMemberSafetyQueries(queryClient, userId)
    },
  })
}

export function useUnblockUserMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.delete(`/users/${userId}/block`)
    },
    onSuccess: async (_data, userId) => {
      await invalidateMemberSafetyQueries(queryClient, userId)
    },
  })
}

export type ReportUserInput = {
  userId: string
  reason: string
  comment?: string
}

export function useReportUserMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async ({ userId, reason, comment }: ReportUserInput) => {
      const body: { reason: string; comment?: string } = { reason }
      if (comment?.trim()) body.comment = comment.trim()
      await request.post(`/users/${userId}/report`, body)
    },
  })
}