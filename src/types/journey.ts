export type ApiMood = 'GREAT' | 'GOOD' | 'OKAY' | 'LOW' | 'STRUGGLING'

export type JourneyStreak = {
  current: number
  best: number
  endedMessage: string | null
  activeDays: number
}

export type JourneyToday = {
  checkedInToday: boolean
  mood: ApiMood | null
  intention: string | null
  streak: JourneyStreak
  pointsAwardedToday: number | null
}

export type JourneyCalendarDay = {
  date: string
  mood: ApiMood | null
  active: boolean
}

export type JourneyCalendar = {
  month: string
  days: JourneyCalendarDay[]
}

export type JourneyRecap = {
  month: string
  activeDays: number
  moods: Record<string, number> | null
  posts: number
  points: number
  lessons: number
  events: number
  badges: number
}

export type JourneyWeekDay = {
  date: string
  mood: ApiMood | null
  active: boolean
}

export type JourneyWeek = {
  weekStart: string
  weekEnd: string
  days: JourneyWeekDay[]
  note: string
}

export type JourneyMilestone = {
  id: string
  kind: string
  title: string
  description: string | null
  earnedAt: string | null
}

export type StreakCheckInPayload = {
  mood?: ApiMood
  moodNote?: string
  intention?: string
}