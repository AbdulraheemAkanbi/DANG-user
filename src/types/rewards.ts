import type {
  BadgeMonth,
  ChallengeTask,
  LeaderboardEntry,
  LeaderboardRange,
} from '@/lib/challenges-data'

export type RewardsPeriod = 'week' | 'month' | 'all'

export function leaderboardRangeToPeriod(range: LeaderboardRange): RewardsPeriod {
  if (range === 'week' || range === 'all') return range
  return 'month'
}

export type RewardsMe = {
  balance: number
  lifetime: number
  thisMonth: number
  monthRank: number
  monthTotal: number
  allTimeRank: number
  allTimeTotal: number
  streak: number
  nextMilestoneDays: number | null
  earnedBadgeCount: number
}

export type RewardsDaily = {
  enabled: boolean
  date: string | null
  monthKey: string | null
  monthLabel: string
  tasks: ChallengeTask[]
  allDone: boolean
  bonusPoints: number
  badgeEarned: boolean
  monthlyBadges: RewardsDailyMonthBadge[]
  monthlyBadge: {
    id: string
    title: string
    emoji: string
    required: number
    current: number
    daysLeftInMonth: number
    earned: boolean
  } | null
}

/** Badge progress block on `GET /rewards/daily` (`month` or `monthlyBadges[]`). */
export type RewardsDailyMonthBadge = {
  monthKey: string
  monthLabel: string
  daysAllDone: number
  badgeDays: number
  badgeEarned: boolean
  title?: string
  emoji?: string
}

export type RewardsLeaderboard = {
  period: RewardsPeriod
  you: LeaderboardEntry | null
  items: LeaderboardEntry[]
  totalMembers: number
  hasMore: boolean
  nextOffset: number | null
  pointsToPass: number | null
  subtitle: string | null
  youAreFirst: boolean
  firstPlaceBanner: string | null
}

export type RewardsBadgeItem = BadgeMonth

export type RewardsEarningAction = {
  id: string
  icon: string
  iconBg: string
  title: string
  cap: string
  points: number
}

export type RewardsEarning = {
  actions: RewardsEarningAction[]
  dailyBonusPoints: number
  monthlyBadgeRequired: number | null
  streakMilestones: { days: number; points: number; label: string }[]
}

export type RewardsChallengeSummary = {
  id: string
  title: string
  subtitle: string | null
  coverEmoji: string
  joined: boolean
}

export type RewardsHistoryEntry = {
  id: string
  title: string
  points: number
  balanceAfter: number
  createdAt: string
}

export type RewardsHistoryPage = {
  items: RewardsHistoryEntry[]
  page: number
  pageSize: number
  hasNextPage: boolean
}