import type {
  ApiMood,
  JourneyCalendar,
  JourneyCalendarDay,
  JourneyMilestone,
  JourneyRecap,
  JourneyStreak,
  JourneyToday,
  JourneyWeek,
  JourneyWeekDay,
} from '@/types/journey'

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

function pickMood(value: unknown): ApiMood | null {
  const s = pickString(value).toUpperCase()
  if (
    s === 'GREAT'
    || s === 'GOOD'
    || s === 'OKAY'
    || s === 'LOW'
    || s === 'STRUGGLING'
  ) {
    return s
  }
  return null
}

function normalizeStreak(raw: unknown): JourneyStreak {
  const data = asRecord(raw) ?? {}
  const streak = asRecord(data.streak) ?? data
  return {
    current: pickNumber(
      streak.current,
      streak.currentStreak,
      streak.count,
      streak.days,
      data.streakCount,
    ),
    best: pickNumber(
      streak.best,
      streak.longest,
      streak.bestStreak,
      streak.longestStreak,
    ),
    endedMessage: pickString(
      streak.endedStreak,
      streak.endedMessage,
      streak.streakEndedMessage,
    ) || null,
    activeDays: pickActiveDays(streak, data),
  }
}

function pickActiveDays(
  streak: Record<string, unknown>,
  data: Record<string, unknown>,
): number {
  const explicit = pickNumber(
    streak.activeDays,
    data.activeDays,
    data.totalActiveDays,
  )
  if (explicit > 0) return explicit

  const week = streak.activeDaysThisWeek
  if (Array.isArray(week)) {
    return week.filter((day) => {
      const row = asRecord(day)
      return row ? pickBool(row.isActive, row.active, row.wasActive) : false
    }).length
  }

  return 0
}

export function normalizeJourneyToday(raw: unknown): JourneyToday {
  const data = unwrap(raw) ?? {}
  const mood =
    pickMood(data.mood) ?? pickMood(data.todayMood)
  const intention = pickString(data.intention, data.todayIntention) || null
  const checkedInToday = pickBool(
    data.checkedInToday,
    data.hasCheckedInToday,
    data.didCheckInToday,
  ) || Boolean(mood) || Boolean(intention)

  return {
    checkedInToday,
    mood,
    intention,
    streak: normalizeStreak(data),
    pointsAwardedToday: pickNumber(
      data.pointsAwardedToday,
      data.pointsEarnedToday,
      data.checkInPoints,
    ) || null,
  }
}

function normalizeCalendarDay(raw: unknown): JourneyCalendarDay | null {
  const row = asRecord(raw)
  if (!row) return null
  const date = pickString(row.date, row.day, row.isoDate)
  if (!date) return null
  return {
    date,
    mood: pickMood(row.mood),
    active: pickBool(row.active, row.wasActive, row.isActive),
  }
}

export function normalizeJourneyCalendar(
  raw: unknown,
  monthFallback: string,
): JourneyCalendar {
  const data = unwrap(raw) ?? {}
  const month = pickString(data.month, monthFallback) || monthFallback
  const list = Array.isArray(data.days)
    ? data.days
    : Array.isArray(data.calendar)
      ? data.calendar
      : []

  const days = list
    .map(normalizeCalendarDay)
    .filter((d): d is JourneyCalendarDay => Boolean(d))

  return { month, days }
}

export function normalizeJourneyRecap(
  raw: unknown,
  monthFallback: string,
): JourneyRecap {
  const data = unwrap(raw) ?? {}
  return {
    month: pickString(data.month, monthFallback) || monthFallback,
    activeDays: pickNumber(data.activeDays, data.daysActive),
    moods: asRecord(data.moods) as Record<string, number> | null,
    posts: pickNumber(data.posts, data.postCount),
    points: pickNumber(data.pointsEarned, data.points, data.pointCount),
    lessons: pickNumber(
      data.lessonsCompleted,
      data.lessons,
      data.lessonCount,
    ),
    events: pickNumber(data.eventsAttended, data.events, data.eventCount),
    badges: pickNumber(data.badgesEarned, data.badges, data.badgeCount),
  }
}

function normalizeWeekDay(raw: unknown): JourneyWeekDay | null {
  const row = asRecord(raw)
  if (!row) return null
  const date = pickString(row.date, row.day)
  if (!date) return null
  return {
    date,
    mood: pickMood(row.mood),
    active: pickBool(row.active, row.wasActive),
  }
}

export function normalizeJourneyWeek(raw: unknown): JourneyWeek {
  const data = unwrap(raw) ?? {}
  const list = Array.isArray(data.days) ? data.days : []
  const days = list
    .map(normalizeWeekDay)
    .filter((d): d is JourneyWeekDay => Boolean(d))

  return {
    weekStart: pickString(data.weekStart, data.start, days[0]?.date),
    weekEnd: pickString(data.weekEnd, data.end, days.at(-1)?.date),
    days,
    note: pickString(data.note, data.weekNote),
  }
}

export function normalizeJourneyMilestones(raw: unknown): JourneyMilestone[] {
  const data = unwrap(raw) ?? {}
  const list = Array.isArray(data.milestones)
    ? data.milestones
    : Array.isArray(data.items)
      ? data.items
      : Array.isArray(raw)
        ? raw
        : []

  return list
    .map((item, index) => {
      const row = asRecord(item)
      if (!row) return null
      const id = pickString(row.id, row.slug) || `milestone-${index}`
      return {
        id,
        kind: pickString(row.kind, row.type, row.category) || 'milestone',
        title: pickString(row.title, row.name, row.label) || 'Milestone',
        description: pickString(row.description, row.subtitle) || null,
        earnedAt: pickString(row.earnedAt, row.createdAt, row.date) || null,
      } satisfies JourneyMilestone
    })
    .filter((m): m is JourneyMilestone => Boolean(m))
}

export function normalizeStreakMe(raw: unknown): JourneyStreak {
  return normalizeStreak(unwrap(raw) ?? {})
}