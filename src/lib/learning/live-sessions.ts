import type { CourseModule } from '@/lib/learning/types'

export type LiveSessionFilter = 'all' | 'live' | 'upcoming' | 'past'

export type LiveSessionCard = {
  lessonId: string
  title: string
  instructor: string
  duration?: string
  scheduledFor: string | null
  bucket: Exclude<LiveSessionFilter, 'all'>
}

export function collectLiveSessions(
  modules: CourseModule[],
  instructorName: string,
): LiveSessionCard[] {
  const now = Date.now()
  const out: LiveSessionCard[] = []

  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      const isLiveLesson =
        lesson.isLive
        || (lesson.type?.toUpperCase().includes('LIVE') ?? false)
      if (!isLiveLesson && !lesson.scheduledFor) continue

      const scheduled = lesson.scheduledFor
        ? new Date(lesson.scheduledFor).getTime()
        : null

      let bucket: LiveSessionCard['bucket'] = 'upcoming'
      if (lesson.isLive) {
        bucket = 'live'
      } else if (scheduled != null && scheduled < now - 60 * 60 * 1000) {
        bucket = 'past'
      } else if (scheduled != null && scheduled <= now) {
        bucket = 'live'
      }

      out.push({
        lessonId: lesson.id,
        title: lesson.title,
        instructor: instructorName,
        duration: lesson.duration,
        scheduledFor: lesson.scheduledFor ?? null,
        bucket,
      })
    }
  }

  return out.sort((a, b) => {
    const order = { live: 0, upcoming: 1, past: 2 }
    const d = order[a.bucket] - order[b.bucket]
    if (d !== 0) return d
    const ta = a.scheduledFor ? Date.parse(a.scheduledFor) : 0
    const tb = b.scheduledFor ? Date.parse(b.scheduledFor) : 0
    return tb - ta
  })
}

export function filterLiveSessions(
  items: LiveSessionCard[],
  filter: LiveSessionFilter,
): LiveSessionCard[] {
  if (filter === 'all') return items
  return items.filter((i) => i.bucket === filter)
}