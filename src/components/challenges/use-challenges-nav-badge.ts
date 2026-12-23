'use client'

import { useRewardsDailyQuery } from '@/app/rewards/api-requests'
import { incompleteDailyTaskCount } from '@/lib/rewards/normalize'

/** Incomplete daily tasks for sidebar badge (0 = hide). */
export function useChallengesNavBadge(): number {
  const daily = useRewardsDailyQuery()
  return incompleteDailyTaskCount(daily.data)
}