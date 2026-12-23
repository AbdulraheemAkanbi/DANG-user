'use client'

import {
  REWARDS_BADGES,
  REWARDS_CHALLENGES,
  REWARDS_DAILY,
  REWARDS_EARNING,
  REWARDS_HISTORY,
  REWARDS_LEADERBOARD,
  REWARDS_ME,
  STREAKS_ME,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeRewardsBadges,
  normalizeRewardsChallenges,
  normalizeRewardsDaily,
  normalizeRewardsEarning,
  normalizeRewardsHistory,
  normalizeRewardsLeaderboard,
  normalizeRewardsMe,
} from '@/lib/rewards/normalize'
import type { LeaderboardRange } from '@/lib/challenges-data'
import {
  leaderboardRangeToPeriod,
  type RewardsPeriod,
} from '@/types/rewards'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { getCookie } from 'cookies-next'

import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'

export const LEADERBOARD_PAGE_SIZE = 20

function hasAuth() {
  return Boolean(getCookie(AUTH_ACCESS_COOKIE))
}

export function invalidateRewards(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: [REWARDS_ME] }),
    queryClient.invalidateQueries({ queryKey: [REWARDS_DAILY] }),
    queryClient.invalidateQueries({ queryKey: [REWARDS_LEADERBOARD] }),
    queryClient.invalidateQueries({ queryKey: [REWARDS_BADGES] }),
    queryClient.invalidateQueries({ queryKey: [REWARDS_EARNING] }),
    queryClient.invalidateQueries({ queryKey: [REWARDS_CHALLENGES] }),
    queryClient.invalidateQueries({ queryKey: [REWARDS_HISTORY] }),
    queryClient.invalidateQueries({ queryKey: [STREAKS_ME] }),
  ])
}

export function useRewardsMeQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [REWARDS_ME],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/rewards/me')
      return normalizeRewardsMe(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useRewardsDailyQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [REWARDS_DAILY],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/rewards/daily')
      return normalizeRewardsDaily(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

type LeaderboardQueryOpts = {
  enabled?: boolean
  limit?: number
  monthLabel?: string
}

export function useRewardsLeaderboardQuery(
  range: LeaderboardRange,
  { enabled = true, limit = LEADERBOARD_PAGE_SIZE, monthLabel = 'this month' }: LeaderboardQueryOpts = {},
) {
  const period = leaderboardRangeToPeriod(range)
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [REWARDS_LEADERBOARD, period, limit],
    queryFn: async ({ pageParam }) => {
      const offset = typeof pageParam === 'number' ? pageParam : 0
      const { data } = await request.get<unknown>('/rewards/leaderboard', {
        params: { period, offset, limit },
      })
      return normalizeRewardsLeaderboard(data, period, monthLabel)
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined
      if (lastPage.nextOffset != null) return lastPage.nextOffset
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0)
      return loaded
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useRewardsLeaderboardPreviewQuery(
  period: RewardsPeriod = 'month',
  enabled = true,
  monthLabel = 'this month',
) {
  const request = useRequest()

  return useQuery({
    queryKey: [REWARDS_LEADERBOARD, 'preview', period, monthLabel],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/rewards/leaderboard', {
        params: { period, offset: 0, limit: 3 },
      })
      return normalizeRewardsLeaderboard(data, period, monthLabel)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useRewardsBadgesQuery(enabled = true) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: [REWARDS_BADGES],
    queryFn: async () => {
      const daily = queryClient.getQueryData(
        [REWARDS_DAILY],
      ) as ReturnType<typeof normalizeRewardsDaily> | undefined
      const { data } = await request.get<unknown>('/rewards/badges')
      return normalizeRewardsBadges(data, daily ?? null)
    },
    enabled: hasAuth() && enabled,
    staleTime: 60_000,
  })
}

export function useRewardsEarningQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [REWARDS_EARNING],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/rewards/earning')
      return normalizeRewardsEarning(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 60_000,
  })
}

export function useRewardsChallengesQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [REWARDS_CHALLENGES],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/rewards/challenges', {
        params: { page: 1, pageSize: 10 },
      })
      return normalizeRewardsChallenges(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 60_000,
  })
}

export function useRewardsHistoryQuery(page: number, pageSize: number, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [REWARDS_HISTORY, page, pageSize],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/rewards/me/history', {
        params: { page, pageSize },
      })
      return normalizeRewardsHistory(data, page, pageSize)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useRewardsJoinChallengeMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (challengeId: string) => {
      const { data } = await request.post<unknown>(
        `/rewards/challenges/${challengeId}/join`,
      )
      return data
    },
    onSuccess: async () => {
      await invalidateRewards(queryClient)
    },
  })
}