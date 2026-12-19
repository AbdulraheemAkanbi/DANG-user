export const LEARNING_HUB_TABS = ['discover', 'my'] as const
export type LearningHubTab = (typeof LEARNING_HUB_TABS)[number]

export const LEARNING_CATEGORIES = [
  'All Categories',
  'Paid & Free',
  'Premium',
  'Paid',
  'Free',
] as const

export type LearningCategory = (typeof LEARNING_CATEGORIES)[number]

export type CoursePricing = 'free' | 'paid' | 'premium'

export type CourseListItem = {
  id: string
  /** Same as `id` — used in `/learning/[id]` routes */
  slug: string
  title: string
  category: string
  categoryLabel: string
  instructor: string
  lessonCount: number
  duration: string
  students: number
  priceLabel?: string
  pricing: CoursePricing
  progress?: number
  enrolled?: boolean
  thumbnailUrl?: string | null
  enrollmentId?: string | null
}

export type CourseLesson = {
  id: string
  title: string
  duration?: string
  completed?: boolean
  current?: boolean
  downloadable?: boolean
  type?: string
  isLive?: boolean
  scheduledFor?: string | null
}

export type CourseModule = {
  id: string
  title: string
  lessonCount: number
  lessons: CourseLesson[]
}

export type CourseResource = {
  id: string
  title: string
  fileUrl?: string | null
  moduleTitle?: string
}

export type CourseDetail = CourseListItem & {
  modules: number
  studyTime: string
  price: number
  priceMinorUnits: number
  pointsPrice: number
  about: string
  learnItems: string[]
  requirements: string[]
  instructorName: string
  instructorInitials: string
  instructorColor: string
  instructorAvatarUrl?: string | null
  certificateEnabled: boolean
  currency: string
}

export const COURSE_TABS = [
  'information',
  'content',
  'live',
  'resources',
] as const
export type CourseTabId = (typeof COURSE_TABS)[number]

export const COURSE_TAB_LABELS: Record<CourseTabId, string> = {
  information: 'Information',
  content: 'Content',
  live: 'Live session',
  resources: 'Resources',
}

export type CourseAsideVariant = 'overview' | 'progress' | 'complete'

export type LessonDetail = {
  id: string
  title: string
  /** API lesson type, e.g. TEXT, VIDEO */
  lessonType: string
  content: string
  videoUrl: string | null
  resources: CourseResource[]
  completed: boolean
  positionSeconds: number
  courseId: string | null
  enrollmentId: string | null
}

export type CourseDetailBundle = {
  course: CourseDetail
  modules: CourseModule[]
  resources: CourseResource[]
  enrollmentId: string | null
  liveLessonId: string | null
}

export type LearningListPage = {
  courses: CourseListItem[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export type ContinueWatchingItem = {
  lessonId: string
  courseId: string
  courseTitle: string
  lessonTitle: string
  thumbnailUrl?: string | null
  progressPercent?: number
}

export type LiveSessionState = {
  status: string
  joinUrl: string | null
  replayUrl: string | null
  scheduledAt: string | null
}

export type CourseCertificate = {
  id: string
  courseId: string
  courseTitle: string
  issuedAt: string | null
  downloadUrl: string | null
  verifyCode: string | null
  recipientName: string | null
  courseDescription?: string | null
  instructorName?: string | null
  imageUrl?: string | null
}