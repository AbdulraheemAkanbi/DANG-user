/**
 * Learning hub UI constants and client-side filter helpers.
 * Course data comes from the API (see `lib/learning/normalize` + learning api-requests).
 */

export {
  LEARNING_HUB_TABS,
  LEARNING_CATEGORIES,
  COURSE_TABS,
  COURSE_TAB_LABELS,
  type LearningHubTab,
  type LearningCategory,
  type CoursePricing,
  type CourseListItem,
  type CourseLesson,
  type CourseModule,
  type CourseResource,
  type CourseDetail,
  type CourseTabId,
  type CourseAsideVariant,
  type LessonDetail,
} from '@/lib/learning/types'

import type {
  CourseAsideVariant,
  CourseListItem,
  LearningCategory,
} from '@/lib/learning/types'

export function filterCoursesByCategory(
  courses: CourseListItem[],
  category: LearningCategory,
): CourseListItem[] {
  if (category === 'All Categories') return courses
  if (category === 'Paid') {
    return courses.filter((c) => c.pricing === 'paid')
  }
  if (category === 'Free') {
    return courses.filter((c) => c.pricing === 'free')
  }
  if (category === 'Premium') {
    return courses.filter((c) => c.pricing === 'premium')
  }
  if (category === 'Paid & Free') {
    return courses.filter(
      (c) => c.pricing === 'paid' || c.pricing === 'free',
    )
  }
  return courses
}

export function filterCoursesByQuery(
  courses: CourseListItem[],
  query: string,
): CourseListItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return courses
  return courses.filter(
    (c) =>
      c.title.toLowerCase().includes(q)
      || c.instructor.toLowerCase().includes(q)
      || c.category.toLowerCase().includes(q),
  )
}

export function asideVariantForCourse(
  course: CourseListItem,
  force?: string | null,
): CourseAsideVariant {
  if (force === 'complete' || course.progress === 100) return 'complete'
  if (force === 'overview') return 'overview'
  if (course.enrolled && (course.progress ?? 0) > 0) return 'progress'
  if (course.enrolled) return 'progress'
  return 'overview'
}

export function firstLessonId(modules: { lessons: { id: string; current?: boolean }[] }[]): string | null {
  for (const mod of modules) {
    const lesson =
      mod.lessons.find((l) => l.current) ?? mod.lessons[0]
    if (lesson) return lesson.id
  }
  return null
}

export function lessonNeighbors(
  modules: { lessons: { id: string }[] }[],
  lessonId: string,
): { prev: string | null; next: string | null } {
  const flat: string[] = []
  for (const mod of modules) {
    for (const l of mod.lessons) flat.push(l.id)
  }
  const idx = flat.indexOf(lessonId)
  if (idx < 0) return { prev: null, next: null }
  return {
    prev: idx > 0 ? flat[idx - 1]! : null,
    next: idx < flat.length - 1 ? flat[idx + 1]! : null,
  }
}