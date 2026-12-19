import type { CourseListItem, LearningHubTab } from '@/lib/learning/types'

/** Figma discover chips (API category wiring when backend sends official list). */
export const LEARNING_DISCOVER_CHIPS = [
  'All',
  'Finances',
  'Business',
  'Networking',
  'Social',
] as const

export type LearningDiscoverChip = (typeof LEARNING_DISCOVER_CHIPS)[number]

export const MY_COURSES_STATUS_CHIPS = [
  'All',
  'Ongoing',
  'Completed',
] as const

export type MyCoursesStatusChip = (typeof MY_COURSES_STATUS_CHIPS)[number]

export function discoverChipToCategoryParam(
  chip: LearningDiscoverChip,
): string | undefined {
  if (chip === 'All') return undefined
  return chip
}

export function myCoursesChipToStatusParam(
  chip: MyCoursesStatusChip,
): 'ongoing' | 'completed' | undefined {
  if (chip === 'Ongoing') return 'ongoing'
  if (chip === 'Completed') return 'completed'
  return undefined
}

export function courseActionHref(course: CourseListItem): string {
  return `/learning/${encodeURIComponent(course.id)}`
}

export function courseActionLabel(_course: CourseListItem): string {
  return 'View course'
}

export function courseShowsProgress(
  course: CourseListItem,
  hubTab: LearningHubTab,
): boolean {
  if (hubTab !== 'my') return false
  return Boolean(course.enrolled)
}

export function courseProgressPercent(course: CourseListItem): number {
  if (course.progress == null) return 0
  return Math.min(100, Math.max(0, Math.round(course.progress)))
}

const HUB_NON_AMOUNT_PRICE_LABELS = new Set([
  'premium',
  'free',
  'paid',
])

/** Hub cards: show formatted price only, not tier labels like Premium. */
export function courseListAmountLabel(
  course: CourseListItem,
): string | null {
  const label = course.priceLabel?.trim()
  if (!label) return null
  if (HUB_NON_AMOUNT_PRICE_LABELS.has(label.toLowerCase())) return null
  if (label.includes('₦')) return label
  if (/[\d,.]/.test(label) && course.pricing === 'paid') return label
  return null
}