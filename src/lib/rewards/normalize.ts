import type {
  BadgeMonth,
  ChallengeTask,
  LeaderboardEntry,
  UserChallengesStats,
} from '@/lib/challenges-data'
import type { JourneyStreak } from '@/types/journey'
import type {
  RewardsBadgeItem,
  RewardsChallengeSummary,
  RewardsDaily,
  RewardsDailyMonthBadge,
  RewardsEarning,
  RewardsEarningAction,
  RewardsHistoryEntry,
  RewardsHistoryPage,
  RewardsLeaderboard,
  RewardsMe,
  RewardsPeriod,
} from '@/types/rewards'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrap(raw: unknown): Record<string, unknown> | null {
  const root = asRecord(raw)
  if (!root) return null
  const nested = asRecord(root.data)
  return nested ?? root
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickNumber(...values: unknown[]): number {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value)
      if (Number.isFinite(n)) return n
    }
  }
  return 0
}

function pickBool(...values: unknown[]): boolean {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return false
}

function pickArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

const AVATAR_COLORS = [
  '#E8B4B8',
  '#A8C5E8',
  '#C5E8A8',
  '#E8D4B4',
  '#D4B4E8',
  '#6660E0',
  '#817CE6',
]

function avatarColor(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash + seed.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length
  }
  return AVATAR_COLORS[hash] ?? AVATAR_COLORS[0]
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase()
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase()
}

function formatGreetingDate(isoDate: string | null): string {
  if (!isoDate) {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
  }
  const parsed = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }
  return parsed.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function daysLeftInMonth(monthKey: string | null): number {
  const now = new Date()
  let year = now.getFullYear()
  let month = now.getMonth()
  if (monthKey && /^\d{4}-\d{2}$/.test(monthKey)) {
    const [y, m] = monthKey.split('-').map(Number)
    if (y && m) {
      year = y
      month = m - 1
    }
  }
  const end = new Date(year, month + 1, 0)
  const diff = Math.ceil((end.getTime() - now.setHours(0, 0, 0, 0)) / 86_400_000)
  return Math.max(0, diff)
}

function monthLabelFromKey(monthKey: string | null, fallback: string): string {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return fallback
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1, 1)
  if (Number.isNaN(d.getTime())) return fallback
  return d.toLocaleDateString(undefined, { month: 'long' })
}

const TASK_ICON_MAP: Record<string, { icon: string; iconBg: string }> = {
  CHECK_IN: { icon: '✅', iconBg: 'bg-emerald-50' },
  PRAYER: { icon: '🙏', iconBg: 'bg-emerald-50' },
  DAILY_PRAYER: { icon: '🙏', iconBg: 'bg-emerald-50' },
  REPLY: { icon: '💬', iconBg: 'bg-primary-50' },
  REPLIES: { icon: '💬', iconBg: 'bg-primary-50' },
  POST: { icon: '✍️', iconBg: 'bg-violet-50' },
  LIVE: { icon: '🎙️', iconBg: 'bg-orange-50' },
  LIVE_ROOM: { icon: '🎙️', iconBg: 'bg-orange-50' },
}

function taskVisual(type: string, explicitIcon: string): { icon: string; iconBg: string } {
  const key = type.toUpperCase().replace(/\s+/g, '_')
  const mapped = TASK_ICON_MAP[key]
  if (mapped) return mapped
  if (explicitIcon) return { icon: explicitIcon, iconBg: 'bg-neutral-surface' }
  return { icon: '🎯', iconBg: 'bg-primary-50' }
}

function normalizeChallengeTask(raw: unknown, index: number): ChallengeTask {
  const row = asRecord(raw) ?? {}
  const progressBlock = asRecord(row.progress)
  const id = pickString(row.id, row.taskId, row.key, row.dailyTaskId) || `task-${index}`
  const title = pickString(
    row.title,
    row.name,
    row.label,
    row.description,
    row.context,
  ) || 'Challenge'
  const type = pickString(
    row.type,
    row.actionType,
    row.activity,
    row.code,
    row.trigger,
  )
  const explicitIcon = pickString(row.icon, row.emoji)
  const { icon, iconBg } = taskVisual(type, explicitIcon)
  const points = pickNumber(
    row.points,
    row.rewardPoints,
    row.pointValue,
    row.reward,
  )
  const target = pickNumber(
    row.target,
    row.required,
    row.goal,
    row.total,
    row.progressTarget,
    row.targetCount,
    progressBlock?.target,
    progressBlock?.total,
    progressBlock?.required,
    1,
  )
  const current = pickNumber(
    row.current,
    row.completedCount,
    row.progressCurrent,
    row.doneCount,
    row.count,
    progressBlock?.current,
    progressBlock?.completed,
    progressBlock?.count,
  )
  const done = pickBool(
    row.done,
    row.completed,
    row.isDone,
    row.isComplete,
    row.finished,
  ) || (target > 0 && current >= target)

  let progress = pickNumber(
    row.progressPercent,
    row.percent,
    row.progressPct,
    progressBlock?.percent,
  )
  const progressRatio = pickNumber(row.progress)
  if (!progress && progressRatio > 0 && progressRatio <= 1) {
    progress = Math.round(progressRatio * 100)
  }
  if (!progress && target > 0) {
    progress = Math.min(100, Math.round((current / target) * 100))
  }
  if (done) progress = 100

  let statusLabel = pickString(
    row.statusLabel,
    row.statusText,
    row.progressLabel,
    typeof row.status === 'string' ? row.status : '',
  )
  if (!statusLabel) {
    if (done) statusLabel = 'Done'
    else if (target > 1) statusLabel = `${Math.min(current, target)} of ${target}`
    else statusLabel = current > 0 ? 'In progress' : 'Not started'
  }

  return {
    id,
    title,
    icon,
    iconBg,
    points,
    progress,
    statusLabel,
    done,
  }
}

function leaderboardPointsLabel(
  period: RewardsPeriod,
  points: number,
  monthLabel: string,
): string {
  if (period === 'month') {
    return `${points.toLocaleString()} points in ${monthLabel}`
  }
  if (period === 'week') {
    return `${points.toLocaleString()} points this week`
  }
  return `${points.toLocaleString()} Dang points`
}

function leaderboardAvatarUrl(
  ...sources: (Record<string, unknown> | null | undefined)[]
): string | undefined {
  for (const source of sources) {
    if (!source) continue
    const url = pickString(
      source.avatarUrl,
      source.photoUrl,
      source.imageUrl,
      source.avatar,
    )
    if (url) return url
  }
  return undefined
}

function normalizeLeaderboardMe(
  meRaw: Record<string, unknown>,
  period: RewardsPeriod,
  monthLabel: string,
): LeaderboardEntry {
  const member = asRecord(meRaw.member) ?? asRecord(meRaw.user)
  const rank = pickNumber(meRaw.rank)
  const points = pickNumber(meRaw.points)
  const avatarUrl = leaderboardAvatarUrl(member, meRaw)
  return {
    id: 'you',
    rank,
    name: 'You',
    initials: avatarUrl ? initialsFromName(pickString(member?.displayName, member?.name) || 'You') : 'Y',
    color: '#6660E0',
    points,
    pointsLabel: leaderboardPointsLabel(period, points, monthLabel),
    isYou: true,
    avatarUrl,
  }
}

function normalizeLeaderboardEntry(
  raw: unknown,
  index: number,
  period: RewardsPeriod,
  monthLabel: string,
): LeaderboardEntry | null {
  const row = asRecord(raw)
  if (!row) return null
  const user = asRecord(row.user) ?? asRecord(row.member) ?? row
  const id = pickString(user.id, row.userId, row.memberId, row.id) || `lb-${index}`
  const name =
    pickString(user.displayName, user.name, user.fullName, row.name, row.displayName)
    || 'Member'
  const rank = pickNumber(row.rank, row.position, index + 1)
  const points = pickNumber(row.points, row.score, row.totalPoints)
  const isYou = pickBool(row.isYou, row.isMe, row.you)
  const pointsLabel = leaderboardPointsLabel(period, points, monthLabel)

  const avatarUrl = leaderboardAvatarUrl(user, row)

  return {
    id,
    rank,
    name: isYou ? 'You' : name,
    initials: isYou ? (avatarUrl ? initialsFromName(name) : 'Y') : initialsFromName(name),
    color: avatarColor(id),
    points,
    pointsLabel,
    isYou,
    avatarUrl,
  }
}

export function normalizeRewardsMe(raw: unknown): RewardsMe {
  const data = unwrap(raw) ?? {}
  const balance = pickNumber(data.balance, data.points, data.totalPoints)
  const lifetime = pickNumber(data.lifetime, data.allTime, data.lifetimePoints, balance)
  const thisMonth = pickNumber(data.thisMonth, data.monthPoints, data.pointsThisMonth)
  const rankings = asRecord(data.rankings) ?? {}
  const month =
    asRecord(data.month) ?? asRecord(rankings.month) ?? {}
  const allTime =
    asRecord(data.allTime) ?? asRecord(rankings.all) ?? {}
  const streakBlock = asRecord(data.streak) ?? data

  return {
    balance,
    lifetime,
    thisMonth,
    monthRank: pickNumber(month.rank, data.monthRank, data.rankThisMonth),
    monthTotal: pickNumber(month.total, month.memberCount, data.monthTotal),
    allTimeRank: pickNumber(allTime.rank, data.allTimeRank, data.rankAllTime),
    allTimeTotal: pickNumber(allTime.total, allTime.memberCount, data.allTimeTotal),
    streak: pickNumber(streakBlock.current, data.streak, data.streakDays),
    nextMilestoneDays: (() => {
      const n = pickNumber(
        asRecord(data.nextMilestone)?.days,
        data.nextStreakMilestoneDays,
      )
      return n > 0 ? n : null
    })(),
    earnedBadgeCount: pickNumber(
      data.earnedBadgeCount,
      data.badgesEarned,
      pickArray(data.badges).length,
    ),
  }
}

function normalizeDailyMonthBlock(raw: unknown): RewardsDailyMonthBadge | null {
  const row = asRecord(raw)
  if (!row) return null
  const monthKey = pickString(row.month, row.monthKey)
  if (!monthKey && pickNumber(row.badgeDays) <= 0) return null
  const monthLabel =
    pickString(row.label, row.monthLabel, row.monthName)
    || monthLabelFromKey(monthKey || null, 'this month')
  return {
    monthKey: monthKey || 'month',
    monthLabel,
    daysAllDone: pickNumber(
      row.daysAllDone,
      row.current,
      row.completed,
      row.progress,
    ),
    badgeDays: pickNumber(row.badgeDays, row.required, row.goal, row.total, 20),
    badgeEarned: pickBool(row.badgeEarned, row.earned, row.isEarned),
    title: pickString(row.title, row.badgeTitle, row.name) || undefined,
    emoji: pickString(row.emoji, row.icon) || undefined,
  }
}

function monthBlockToMonthlyBadge(
  block: RewardsDailyMonthBadge,
): NonNullable<RewardsDaily['monthlyBadge']> {
  const daysLeft = daysLeftInMonth(block.monthKey)
  return {
    id: block.monthKey,
    title: block.title ?? 'Monthly badge',
    emoji: block.emoji ?? (block.badgeEarned ? '🏅' : '🌻'),
    required: block.badgeDays,
    current: block.daysAllDone,
    daysLeftInMonth: daysLeft,
    earned: block.badgeEarned,
  }
}

export function normalizeRewardsDaily(raw: unknown): RewardsDaily {
  const data = unwrap(raw) ?? {}
  const enabled = pickBool(data.enabled, true)

  const monthObj = asRecord(data.month)
  const monthFromObject = monthObj ? normalizeDailyMonthBlock(monthObj) : null
  const monthKey =
    monthFromObject?.monthKey
    || (typeof data.month === 'string' ? pickString(data.month) : null)
    || pickString(data.monthKey)
    || null
  const monthLabel =
    monthFromObject?.monthLabel
    || pickString(data.monthName, data.monthLabel)
    || monthLabelFromKey(monthKey, 'this month')

  const tasksRaw =
    pickArray(data.tasks).length > 0
      ? pickArray(data.tasks)
      : pickArray(data.dailyTasks)
  const tasks = tasksRaw.map((item, i) => normalizeChallengeTask(item, i))

  const monthlyBadges = pickArray(data.monthlyBadges)
    .map((item) => normalizeDailyMonthBlock(item))
    .filter((b): b is RewardsDailyMonthBadge => Boolean(b))

  const badgeFromArray = monthlyBadges[0]
  const badgeBlock = monthFromObject ?? badgeFromArray ?? null

  const legacyBadge =
    asRecord(data.monthlyBadge) ?? asRecord(data.monthBadge)
  const monthlyBadge = badgeBlock
    ? monthBlockToMonthlyBadge(badgeBlock)
    : legacyBadge
      ? {
          id: pickString(legacyBadge.id, legacyBadge.badgeId) || monthKey || 'month-badge',
          title: pickString(legacyBadge.title, legacyBadge.name) || 'Monthly badge',
          emoji: pickString(legacyBadge.emoji, legacyBadge.icon) || '🏅',
          required: pickNumber(legacyBadge.required, legacyBadge.goal, legacyBadge.total, 20),
          current: pickNumber(
            legacyBadge.current,
            legacyBadge.progress,
            legacyBadge.completed,
            legacyBadge.daysAllDone,
          ),
          daysLeftInMonth:
            pickNumber(legacyBadge.daysLeft, daysLeftInMonth(monthKey))
            || daysLeftInMonth(monthKey),
          earned: pickBool(legacyBadge.badgeEarned, legacyBadge.earned),
        }
      : null

  const badgeEarned =
    monthlyBadge?.earned
    ?? badgeBlock?.badgeEarned
    ?? false

  return {
    enabled,
    date: pickString(data.date, data.day) || null,
    monthKey,
    monthLabel,
    tasks,
    allDone: pickBool(data.allDone, data.allThreeDone, data.completedAll),
    bonusPoints: pickNumber(data.bonusPoints, data.allDoneBonus, 50),
    badgeEarned,
    monthlyBadges,
    monthlyBadge,
  }
}

export function normalizeRewardsLeaderboard(
  raw: unknown,
  period: RewardsPeriod,
  monthLabel: string,
): RewardsLeaderboard {
  const data = unwrap(raw) ?? {}
  const itemsRaw =
    pickArray(data.items).length > 0
      ? pickArray(data.items)
      : pickArray(data.entries).length > 0
        ? pickArray(data.entries)
        : pickArray(data.leaderboard)

  const items = itemsRaw
    .map((row, i) => normalizeLeaderboardEntry(row, i, period, monthLabel))
    .filter((e): e is LeaderboardEntry => Boolean(e))

  const meRaw = asRecord(data.me) ?? asRecord(data.you) ?? asRecord(data.myPosition)
  const you =
    (meRaw && normalizeLeaderboardMe(meRaw, period, monthLabel))
    || items.find((e) => e.isYou)
    || null

  const nextPlace = meRaw ? asRecord(meRaw.nextPlace) : null
  const pointsToPass = nextPlace
    ? pickNumber(nextPlace.pointsToPass, nextPlace.gap)
    : null

  const totalMembers = pickNumber(
    meRaw?.totalRanked,
    data.total,
    data.totalMembers,
    data.memberCount,
    items.length,
  )

  const nextOffsetRaw = data.nextOffset
  const nextOffset =
    typeof nextOffsetRaw === 'number' && Number.isFinite(nextOffsetRaw)
      ? nextOffsetRaw
      : null
  const limit = pickNumber(data.limit, 50)
  const offset = pickNumber(data.offset, 0)
  const returned = pickNumber(data.returned, items.length)
  const hasMore =
    'nextOffset' in data
      ? nextOffset !== null
      : pickBool(data.hasMore, data.hasNextPage)
        || (returned >= limit && offset + returned < totalMembers)

  const youAreFirst = you?.rank === 1
  const subtitle =
    pickString(data.subtitle, data.hint, data.caption)
    || (period === 'month'
      ? totalMembers > 0
        ? `${totalMembers.toLocaleString()} members ranked this month`
        : null
      : period === 'week'
        ? totalMembers > 0
          ? `${totalMembers.toLocaleString()} members ranked this week`
          : null
        : totalMembers > 0
          ? `${totalMembers.toLocaleString()} members ranked since launch`
          : null)

  return {
    period,
    you,
    items,
    totalMembers,
    hasMore,
    nextOffset,
    pointsToPass: pointsToPass && pointsToPass > 0 ? pointsToPass : null,
    subtitle,
    youAreFirst,
    firstPlaceBanner: pickString(data.firstPlaceBanner, data.bannerMessage) || null,
  }
}

/** Prefer leaderboard `me` for month rank/points when /rewards/me is stale or empty. */
export function mergeMonthLeaderboardIntoStats(
  stats: UserChallengesStats,
  board: RewardsLeaderboard | null | undefined,
): UserChallengesStats {
  if (!board?.you || board.period !== 'month') return stats
  const { you } = board
  if (you.rank <= 0 && you.points <= 0) return stats

  const monthLabel = stats.monthLabel ?? 'this month'
  const monthRank = you.rank > 0 ? you.rank : stats.monthRank
  const monthPoints = you.points > 0 ? you.points : stats.monthPoints
  const monthTotal =
    board.totalMembers > 0 ? board.totalMembers : stats.monthTotal
  const pointsCardLine =
    monthRank > 0 ? formatRankLine(monthRank, monthTotal, monthLabel) : stats.pointsCardLine
  const pointsCardSub =
    monthRank === 1
      ? 'you are in first place'
      : board.pointsToPass && monthRank > 1
        ? `${board.pointsToPass} points to ${monthRank - 1}${ordinalSuffix(monthRank - 1)}`
        : stats.pointsCardSub

  return {
    ...stats,
    monthRank,
    monthPoints,
    monthTotal,
    pointsCardLine,
    pointsCardSub,
    monthPointsToPass: board.pointsToPass ?? stats.monthPointsToPass,
  }
}

function ordinalSuffix(n: number): string {
  if (n <= 0) return ''
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 13) return 'th'
  switch (n % 10) {
    case 1:
      return 'st'
    case 2:
      return 'nd'
    case 3:
      return 'rd'
    default:
      return 'th'
  }
}

const BADGE_BG = [
  'bg-emerald-50',
  'bg-orange-50',
  'bg-rose-50',
  'bg-amber-50',
  'bg-yellow-50',
  'bg-primary-50',
]

function badgeState(
  earned: boolean,
  active: boolean,
  locked: boolean,
): BadgeMonth['state'] {
  if (earned) return 'earned'
  if (locked) return 'locked'
  if (active) return 'active'
  return 'locked'
}

export function normalizeRewardsBadges(raw: unknown, daily: RewardsDaily | null): RewardsBadgeItem[] {
  const data = unwrap(raw) ?? {}
  const itemsRaw = pickArray(data.items).length > 0 ? pickArray(data.items) : pickArray(data.badges)
  if (itemsRaw.length === 0 && daily) {
    const fromDaily =
      daily.monthlyBadges.length > 0
        ? daily.monthlyBadges
        : daily.monthlyBadge
          ? [
              {
                monthKey: daily.monthlyBadge.id,
                monthLabel: daily.monthLabel,
                daysAllDone: daily.monthlyBadge.current,
                badgeDays: daily.monthlyBadge.required,
                badgeEarned: daily.monthlyBadge.earned,
                title: daily.monthlyBadge.title,
                emoji: daily.monthlyBadge.emoji,
              },
            ]
          : []
    if (fromDaily.length > 0) {
      return fromDaily.map((block, index) => {
        const earned = block.badgeEarned
        const inProgress = !earned && block.badgeDays > 0
        return {
          id: block.monthKey || `badge-${index}`,
          month: block.monthLabel,
          title: block.title ?? 'Monthly badge',
          emoji: block.emoji ?? (earned ? '🏅' : '🌻'),
          bg: BADGE_BG[index % BADGE_BG.length],
          state: earned ? 'earned' : inProgress ? 'active' : 'locked',
          progress:
            inProgress
              ? { current: block.daysAllDone, total: block.badgeDays }
              : undefined,
        }
      })
    }
  }

  return itemsRaw.map((item, index) => {
    const row = asRecord(item) ?? {}
    const monthKey = pickString(row.month, row.monthKey, row.period)
    const month =
      pickString(row.monthName, row.monthLabel)
      || monthLabelFromKey(monthKey || null, 'Month')
    const earned = pickBool(row.earned, row.isEarned, row.hasEarned)
    const active = pickBool(row.active, row.isActive, row.inProgress)
    const locked = pickBool(row.locked, row.isLocked) || (!earned && !active)
    const state = badgeState(earned, active, locked)
    const required = pickNumber(row.required, row.goal, row.total, 20)
    const current = pickNumber(row.current, row.progress, row.completed)

    return {
      id: pickString(row.id, row.badgeId, monthKey) || `badge-${index}`,
      month,
      title: pickString(row.title, row.name) || 'Badge',
      emoji: pickString(row.emoji, row.icon) || (state === 'locked' ? '🔒' : '🏅'),
      bg: pickString(row.bg, row.background) || BADGE_BG[index % BADGE_BG.length],
      state,
      progress:
        state === 'active' && required > 0
          ? { current, total: required }
          : undefined,
      opensLabel:
        state === 'locked'
          ? pickString(row.opensLabel, row.opensAtLabel) || `Opens next month`
          : undefined,
      earnedDetail:
        earned && asRecord(row.earnedDetail)
          ? {
              finished: pickString(row.finished, row.completedLabel) || '',
              pointsFromMonth: pickString(row.pointsFromMonth) || '',
              place: pickString(row.place) || '',
              earnedOn: pickString(row.earnedOn, row.earnedAt) || '',
            }
          : undefined,
    }
  })
}

const EARNING_ICON_DEFAULTS: Record<string, { icon: string; iconBg: string }> = {
  CHECK_IN: { icon: '✅', iconBg: 'bg-emerald-50' },
  PRAYER: { icon: '🙏', iconBg: 'bg-primary-50' },
  REPLY: { icon: '💬', iconBg: 'bg-sky-50' },
  POST: { icon: '✍️', iconBg: 'bg-violet-50' },
  LIVE: { icon: '🎙️', iconBg: 'bg-orange-50' },
  STREAK: { icon: '🔥', iconBg: 'bg-rose-50' },
  BONUS: { icon: '🎁', iconBg: 'bg-amber-50' },
}

function normalizeEarningAction(raw: unknown, index: number): RewardsEarningAction | null {
  const row = asRecord(raw)
  if (!row) return null
  const code = pickString(row.code, row.type, row.actionType, row.key).toUpperCase()
  const visual = EARNING_ICON_DEFAULTS[code] ?? {
    icon: pickString(row.icon, row.emoji) || '⭐',
    iconBg: 'bg-neutral-surface',
  }
  const title = pickString(row.title, row.name, row.label) || 'Activity'
  const cap = pickString(
    row.cap,
    row.frequencyLabel,
    row.limitLabel,
    row.description,
  ) || 'When available'
  const points = pickNumber(row.points, row.pointValue, row.reward)
  const id = pickString(row.id) || `earn-${index}`
  return { id, ...visual, title, cap, points }
}

export function normalizeRewardsEarning(raw: unknown): RewardsEarning {
  const data = unwrap(raw) ?? {}
  const actionsRaw =
    pickArray(data.actions).length > 0
      ? pickArray(data.actions)
      : pickArray(data.pointActions)
  const actions = actionsRaw
    .map((row, i) => normalizeEarningAction(row, i))
    .filter((a): a is RewardsEarningAction => Boolean(a))

  const milestonesRaw = pickArray(data.streakMilestones)
  const streakMilestones = milestonesRaw.map((item) => {
    const row = asRecord(item) ?? {}
    const days = pickNumber(row.days, row.streakDays, row.threshold)
    const points = pickNumber(row.points, row.rewardPoints)
    const label =
      pickString(row.label, row.title) || `${days} day streak`
    return { days, points, label }
  })

  const daily = asRecord(data.dailyTasks) ?? asRecord(data.dailyBonus) ?? {}

  return {
    actions,
    dailyBonusPoints: pickNumber(
      daily.bonusPoints,
      data.dailyBonusPoints,
      data.allThreeBonus,
      50,
    ),
    monthlyBadgeRequired: (() => {
      const n = pickNumber(
        asRecord(data.monthlyBadge)?.required,
        data.monthlyBadgeRequired,
      )
      return n > 0 ? n : null
    })(),
    streakMilestones,
  }
}

export function normalizeRewardsChallenges(raw: unknown): RewardsChallengeSummary[] {
  const data = unwrap(raw) ?? {}
  const itemsRaw =
    pickArray(data.items).length > 0
      ? pickArray(data.items)
      : pickArray(data.challenges)
  return itemsRaw.map((item, index) => {
    const row = asRecord(item) ?? {}
    const id = pickString(row.id) || `challenge-${index}`
    return {
      id,
      title: pickString(row.title, row.name) || 'Challenge',
      subtitle: pickString(row.subtitle, row.description) || null,
      coverEmoji: pickString(row.emoji, row.icon, row.coverEmoji) || '🏆',
      joined: pickBool(row.joined, row.isJoined, row.hasJoined),
    }
  })
}

export function normalizeRewardsHistory(raw: unknown, page: number, pageSize: number): RewardsHistoryPage {
  const data = unwrap(raw) ?? {}
  const itemsRaw =
    pickArray(data.items).length > 0
      ? pickArray(data.items)
      : pickArray(data.history)
  const items: RewardsHistoryEntry[] = itemsRaw.map((item, index) => {
    const row = asRecord(item) ?? {}
    const reversed = pickBool(row.reversed)
    const baseTitle = pickString(
      row.context,
      row.note,
      row.title,
      row.reason,
      row.label,
      row.action,
    ) || 'Points'
    return {
      id: pickString(row.id) || `hist-${page}-${index}`,
      title: reversed ? `${baseTitle} (reversed)` : baseTitle,
      points: pickNumber(row.points, row.amount, row.delta),
      balanceAfter: pickNumber(
        row.balance,
        row.balanceAfter,
        row.runningBalance,
      ),
      createdAt: pickString(row.date, row.createdAt, row.timestamp) || '',
    }
  })
  const total = pickNumber(data.total, data.totalCount)
  const totalPages = pickNumber(data.totalPages)
  const hasNextPage =
    'hasNext' in data
      ? pickBool(data.hasNext)
      : pickBool(data.hasNextPage, data.hasMore)
        || (totalPages > 0
          ? page < totalPages
          : total > 0
            ? page * pageSize < total
            : items.length >= pageSize)

  return {
    items,
    page,
    pageSize,
    hasNextPage,
  }
}

function formatRankLine(rank: number, total: number, periodLabel: string): string {
  if (rank <= 0) return 'Unranked'
  const ord = ordinal(rank)
  if (periodLabel) return `${ord} in ${periodLabel}`
  return `${ord}`
}

function ordinal(n: number): string {
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`
  switch (n % 10) {
    case 1:
      return `${n}st`
    case 2:
      return `${n}nd`
    case 3:
      return `${n}rd`
    default:
      return `${n}th`
  }
}

function pointsGapSub(rank: number, points: number, ahead?: number): string {
  if (rank <= 0) return 'finish one challenge to join the board'
  if (ahead && ahead > 0) return `${ahead} points ahead of next`
  if (rank === 1) return 'you are in first place'
  return `${points.toLocaleString()} points this period`
}

export function buildUserChallengesStats(input: {
  me: RewardsMe | null | undefined
  daily: RewardsDaily | null | undefined
  streak: JourneyStreak | null | undefined
  displayName?: string
  /** Prefer journey today when `/streaks/me` omits copy */
  streakEndedMessage?: string | null
}): UserChallengesStats {
  const me = input.me
  const daily = input.daily
  const streakInfo = input.streak
  const monthLabel = daily?.monthLabel ?? monthLabelFromKey(null, 'this month')

  const streak = streakInfo?.current ?? me?.streak ?? 0
  const allTimePoints = me?.lifetime ?? me?.balance ?? 0
  const monthPoints = me?.thisMonth ?? 0
  const monthRank = me?.monthRank ?? 0
  const monthTotal = me?.monthTotal ?? 0
  const allTimeRank = me?.allTimeRank ?? 0
  const allTimeTotal = me?.allTimeTotal ?? monthTotal

  const badge = daily?.monthlyBadge
  const julyBadgeCurrent =
    badge?.current
    ?? daily?.monthlyBadges[0]?.daysAllDone
    ?? 0
  const julyBadgeTotal =
    badge?.required
    ?? daily?.monthlyBadges[0]?.badgeDays
    ?? 20
  const julyDaysLeft = badge?.daysLeftInMonth ?? daysLeftInMonth(daily?.monthKey ?? null)

  const tasks = daily?.tasks ?? []
  /** Banner + modal: only `GET /rewards/daily` → `allDone` (not inferred from tasks). */
  const showAllDoneBanner = Boolean(daily?.allDone)
  const streakEndedMessage =
    input.streakEndedMessage
    ?? streakInfo?.endedMessage
    ?? null
  const showStreakLost = streak === 0 && Boolean(streakEndedMessage)
  const showWelcome =
    allTimePoints === 0
    && tasks.length > 0
    && tasks.every((t) => !t.done)

  const pointsCardLine =
    monthRank > 0
      ? formatRankLine(monthRank, monthTotal, monthLabel)
      : 'Unranked'
  const pointsCardSub =
    monthRank > 0
      ? pointsGapSub(monthRank, monthPoints)
      : 'finish one challenge to join the board'

  const greetingDate = formatGreetingDate(daily?.date ?? null)
  const greetingExtra = input.displayName
    ? `Hello ${input.displayName} 👋`
    : undefined

  return {
    streak,
    streakBest: streakInfo?.best,
    greetingDate,
    greetingExtra,
    monthLabel,
    badgeTitle:
      badge?.title
      ?? daily?.monthlyBadges[0]?.title,
    badgeEmoji:
      badge?.emoji
      ?? daily?.monthlyBadges[0]?.emoji
      ?? (daily?.badgeEarned ? '🏅' : '🌻'),
    allTimePoints,
    monthPoints,
    monthRank,
    monthTotal,
    allTimeRank,
    allTimeTotal,
    pointsCardLine,
    pointsCardSub,
    julyBadgeCurrent,
    julyBadgeTotal,
    julyDaysLeft,
    showWelcome,
    showStreakLost,
    streakEndedMessage,
    showAllDoneBanner,
    tasks,
  }
}

export function incompleteDailyTaskCount(daily: RewardsDaily | null | undefined): number {
  if (!daily?.tasks?.length) return 0
  return daily.tasks.filter((t) => !t.done).length
}