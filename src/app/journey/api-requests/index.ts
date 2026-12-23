'use client'

import {
  JOURNEY_CALENDAR,
  JOURNEY_MILESTONES,
  JOURNEY_RECAP,
  JOURNEY_TODAY,
  JOURNEY_WEEK,
  STREAKS_ME,
} from '@/constant/api-constant'
import { invalidateRewards } from '@/app/rewards/api-requests'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeJourneyCalendar,
  normalizeJourneyMilestones,
  normalizeJourneyRecap,
  normalizeJourneyToday,
  normalizeJourneyWeek,
  normalizeStreakMe,
} from '@/lib/journey/normalize'
import { buildStreakCheckInPayload } from '@/lib/journey/check-in-payload'
import type { StreakCheckInPayload } from '@/types/journey'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCookie } from 'cookies-next'

import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'

function hasAuth() {
  return Boolean(getCookie(AUTH_ACCESS_COOKIE))
}

function currentMonthParam() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function currentWeekAnchor() {
  return new Date().toISOString().slice(0, 10)
}

function invalidateJourney(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: [JOURNEY_TODAY] }),
    queryClient.invalidateQueries({ queryKey: [JOURNEY_CALENDAR] }),
    queryClient.invalidateQueries({ queryKey: [JOURNEY_RECAP] }),
    queryClient.invalidateQueries({ queryKey: [JOURNEY_WEEK] }),
    queryClient.invalidateQueries({ queryKey: [JOURNEY_MILESTONES] }),
    queryClient.invalidateQueries({ queryKey: [STREAKS_ME] }),
    invalidateRewards(queryClient),
  ])
}

export function useJourneyTodayQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [JOURNEY_TODAY],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/journey/today')
      return normalizeJourneyToday(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useStreaksMeQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [STREAKS_ME],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/streaks/me')
      return normalizeStreakMe(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useJourneyCalendarQuery(month: string, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [JOURNEY_CALENDAR, month],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/journey/calendar', {
        params: { month },
      })
      return normalizeJourneyCalendar(data, month)
    },
    enabled: hasAuth() && enabled && Boolean(month),
    staleTime: 60_000,
  })
}

export function useJourneyRecapQuery(month: string, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [JOURNEY_RECAP, month],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/journey/recap', {
        params: { month },
      })
      return normalizeJourneyRecap(data, month)
    },
    enabled: hasAuth() && enabled && Boolean(month),
    staleTime: 60_000,
  })
}

export function useJourneyWeekQuery(date: string, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [JOURNEY_WEEK, date],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/journey/week', {
        params: { date },
      })
      return normalizeJourneyWeek(data)
    },
    enabled: hasAuth() && enabled && Boolean(date),
    staleTime: 60_000,
  })
}

export function useJourneyMilestonesQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [JOURNEY_MILESTONES],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/journey/milestones')
      return normalizeJourneyMilestones(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 60_000,
  })
}

export function useStreakCheckInMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: StreakCheckInPayload) => {
      const body = buildStreakCheckInPayload(payload)
      if (!body) {
        throw new Error('Check-in must include mood, intention, or mood note.')
      }
      const { data } = await request.post<unknown>('/streaks/check-in', body)
      return data
    },
    onSuccess: async () => {
      await invalidateJourney(queryClient)
    },
  })
}

export function useSaveWeekNoteMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { date: string; note: string }) => {
      const { data } = await request.put<unknown>('/journey/week/note', input)
      return data
    },
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: [JOURNEY_WEEK, variables.date],
      })
    },
  })
}

export { currentMonthParam, currentWeekAnchor }