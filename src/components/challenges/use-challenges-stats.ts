'use client'

import { useMemo } from 'react'

import { useAuthSession } from '@/app/signin/request'
import {
  useRewardsDailyQuery,
  useRewardsLeaderboardPreviewQuery,
  useRewardsMeQuery,
} from '@/app/rewards/api-requests'
import {
  useJourneyTodayQuery,
  useStreaksMeQuery,
} from '@/app/journey/api-requests'
import type { UserChallengesStats } from '@/lib/challenges-data'
import {
  buildUserChallengesStats,
  mergeMonthLeaderboardIntoStats,
} from '@/lib/rewards/normalize'

export function useChallengesStats() {
  const meQuery = useRewardsMeQuery()
  const dailyQuery = useRewardsDailyQuery()
  const streakQuery = useStreaksMeQuery()
  const journeyTodayQuery = useJourneyTodayQuery()
  const monthBoardQuery = useRewardsLeaderboardPreviewQuery(
    'month',
    true,
    dailyQuery.data?.monthLabel ?? 'this month',
  )
  const { data: session } = useAuthSession()

  const displayName = pickName(
    session?.profile?.firstName,
    session?.profile?.displayName,
    session?.email,
  )

  const stats: UserChallengesStats = useMemo(() => {
    const streakEndedMessage =
      streakQuery.data?.endedMessage
      ?? journeyTodayQuery.data?.streak.endedMessage
      ?? null

    const base = buildUserChallengesStats({
      me: meQuery.data,
      daily: dailyQuery.data,
      streak: streakQuery.data,
      displayName,
      streakEndedMessage,
    })
    return mergeMonthLeaderboardIntoStats(base, monthBoardQuery.data)
  }, [
    meQuery.data,
    dailyQuery.data,
    streakQuery.data,
    journeyTodayQuery.data,
    monthBoardQuery.data,
    displayName,
  ])

  const isLoading =
    meQuery.isPending || dailyQuery.isPending || streakQuery.isPending

  return {
    stats,
    isLoading,
    me: meQuery.data,
    daily: dailyQuery.data,
    streak: streakQuery.data,
    isError: meQuery.isError || dailyQuery.isError,
  }
}

function pickName(...values: (string | null | undefined)[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      const base = value.split('@')[0]?.trim()
      if (base) return base.split(/\s+/)[0]
    }
  }
  return undefined
}