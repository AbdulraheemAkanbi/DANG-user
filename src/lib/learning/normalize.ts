import { formatNgn } from '@/lib/auth/membership-plans'
import { minorUnitsToNgn } from '@/lib/payments/tiers'
import type {
  ContinueWatchingItem,
  CourseCertificate,
  CourseDetail,
  CourseDetailBundle,
  CourseLesson,
  CourseListItem,
  CourseModule,
  CoursePricing,
  CourseResource,
  LearningListPage,
  LessonDetail,
  LiveSessionState,
} from '@/lib/learning/types'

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

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  const root = asRecord(raw)
  if (!root) return []
  for (const key of ['data', 'items', 'courses', 'results', 'enrollments']) {
    const v = root[key]
    if (Array.isArray(v)) return v
    const nested = asRecord(v)
    if (nested) {
      for (const k of ['items', 'courses', 'results', 'enrollments']) {
        if (Array.isArray(nested[k])) return nested[k] as unknown[]
      }
    }
  }
  return []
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

function pickFiniteNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value)
      if (Number.isFinite(n)) return n
    }
  }
  return null
}

function normalizeStringList(...sources: unknown[]): string[] {
  for (const source of sources) {
    if (!Array.isArray(source)) continue
    const list = source
      .map((item) =>
        typeof item === 'string'
          ? item.trim()
          : pickString(asRecord(item)?.text, asRecord(item)?.label),
      )
      .filter(Boolean)
    if (list.length > 0) return list
  }
  return []
}

export function formatDurationMinutes(minutes: number): string {
  if (!minutes || minutes <= 0) return '—'
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

function formatDurationFromSeconds(seconds: number): string | undefined {
  if (!seconds || seconds <= 0) return undefined
  return formatDurationMinutes(Math.ceil(seconds / 60))
}

function rowHasMemberAccessFields(...rows: Record<string, unknown>[]): boolean {
  const keys = ['isEnrolled', 'isPaid', 'accessEnded', 'percentComplete'] as const
  return rows.some((row) => keys.some((k) => k in row))
}

/** Member course payloads: `isPaid` = user purchased access; not merely "paid course". */
function learnerHasCourseAccess(
  row: Record<string, unknown>,
  courseRow: Record<string, unknown>,
): boolean {
  if (!rowHasMemberAccessFields(row, courseRow)) return false
  if (pickBool(row.accessEnded, courseRow.accessEnded)) return false
  if (
    pickBool(
      row.isEnrolled,
      row.enrolled,
      courseRow.isEnrolled,
      courseRow.enrolled,
    )
  ) {
    return true
  }
  return pickBool(row.isPaid, courseRow.isPaid)
}

function coursePricing(row: Record<string, unknown>): CoursePricing {
  const minTier = pickString(row.minTier, row.accessTier).toUpperCase()
  if (minTier && minTier !== 'FREE') return 'premium'
  const isFree =
    pickBool(row.isFree)
    || pickString(row.pricing).toLowerCase() === 'free'
  const priceMinor =
    pickFiniteNumber(row.priceMinorUnits, row.priceMinor) ?? 0
  if (isFree || priceMinor <= 0) return 'free'
  return 'paid'
}

function priceLabelFor(row: Record<string, unknown>, pricing: CoursePricing): string {
  if (pricing === 'free') return 'Free'
  if (pricing === 'premium') return 'Premium'
  const priceMinor =
    pickFiniteNumber(row.priceMinorUnits, row.priceMinor) ?? 0
  const currency = pickString(row.currency) || 'NGN'
  if (priceMinor > 0 && currency === 'NGN') {
    return formatNgn(minorUnitsToNgn(priceMinor))
  }
  const priceNgn = pickNumber(row.priceNgn, row.price)
  if (priceNgn > 0) return formatNgn(priceNgn)
  return 'Paid'
}

function instructorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
}

function hashColor(input: string): string {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = input.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  return `hsl(${hue} 45% 55%)`
}

function normalizeLessonSummary(
  raw: unknown,
  ctx?: { completedIds?: Set<string>; currentLessonId?: string | null },
): CourseLesson | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id)
  if (!id) return null
  const title = pickString(row.title) || 'Lesson'
  const durationSec = pickNumber(row.durationSeconds, row.durationSec)
  const durationMin = pickNumber(row.durationMinutes)
  const duration =
    formatDurationFromSeconds(durationSec)
    ?? (durationMin > 0 ? formatDurationMinutes(durationMin) : undefined)
    ?? (pickString(row.duration) || undefined)
  const type = pickString(row.type, row.lessonType).toUpperCase()
  const isLive =
    pickBool(row.isLiveSession, row.isLive, row.live) || type.includes('LIVE')
  const scheduledFor =
    pickString(row.scheduledFor, row.scheduledAt) || null
  const completed =
    pickBool(row.completed, row.isCompleted)
    || (ctx?.completedIds?.has(id) ?? false)
  const current = ctx?.currentLessonId === id

  return {
    id,
    title,
    duration,
    completed,
    current,
    downloadable:
      pickBool(row.downloadable, row.hasResources)
      || (Array.isArray(row.resources) && row.resources.length > 0),
    type,
    isLive,
    scheduledFor,
  }
}

function normalizeModule(
  raw: unknown,
  ctx?: { completedIds?: Set<string>; currentLessonId?: string | null },
): CourseModule | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id) || `mod-${pickString(row.title)}`
  const title = pickString(row.title, row.name) || 'Module'
  const lessonsRaw = row.lessons ?? row.items
  const lessons = Array.isArray(lessonsRaw)
    ? lessonsRaw
        .map((l) => normalizeLessonSummary(l, ctx))
        .filter((l): l is CourseLesson => l !== null)
    : []
  const lessonCount =
    pickNumber(row.lessonCount) || lessons.length || pickNumber(row.lessonsCount)

  return { id, title, lessonCount, lessons }
}

function normalizeModules(
  body: Record<string, unknown>,
  ctx?: { completedIds?: Set<string>; currentLessonId?: string | null },
): CourseModule[] {
  const modulesRaw = body.modules ?? body.courseModules ?? body.outline
  if (!Array.isArray(modulesRaw)) return []
  return modulesRaw
    .map((m) => normalizeModule(m, ctx))
    .filter((m): m is CourseModule => m !== null)
}

function countLessons(modules: CourseModule[]): number {
  return modules.reduce(
    (acc, m) => acc + (m.lessons.length || m.lessonCount),
    0,
  )
}

export function normalizeCourseListItem(
  raw: unknown,
  enrollmentMeta?: {
    enrolled?: boolean
    progress?: number
    enrollmentId?: string | null
  },
): CourseListItem | null {
  const row = asRecord(raw)
  if (!row) return null

  const courseRow = asRecord(row.course) ?? row
  const id = pickString(courseRow.id, row.courseId)
  if (!id) return null

  const title = pickString(courseRow.title, row.title) || 'Course'
  const category =
    pickString(courseRow.category, row.category) || 'General'

  const courseRowRec = courseRow
  const rowRec = row
  const instructor =
    pickString(
      courseRow.instructorName,
      courseRow.instructor,
      row.instructorName,
    ) || '—'
  const modules = normalizeModules(courseRow)
  const lessonCount =
    pickNumber(
      courseRow.totalLessons,
      row.totalLessons,
      courseRow.lessonCount,
      row.lessonCount,
    ) || countLessons(modules) || pickNumber(courseRow.lessonsCount)
  const durationMinutes = pickNumber(
    courseRow.durationMinutes,
    row.durationMinutes,
  )
  const duration =
    pickString(courseRow.duration, row.duration)
    || (durationMinutes > 0 ? formatDurationMinutes(durationMinutes) : '—')
  const students = pickNumber(
    courseRow.studentCount,
    courseRow.enrolledCount,
    courseRow.learnersCount,
    row.studentCount,
  )
  const pricing = coursePricing(courseRow)
  const priceLabel = priceLabelFor(courseRow, pricing)
  const thumbnailUrl =
    pickString(
      courseRow.thumbnailUrl,
      courseRow.coverUrl,
      courseRow.imageUrl,
    ) || null

  const enrolled =
    enrollmentMeta?.enrolled
    ?? pickBool(
      row.enrolled,
      courseRow.enrolled,
      row.isEnrolled,
      courseRow.isEnrolled,
    )
  const progressRaw = pickFiniteNumber(
    enrollmentMeta?.progress,
    row.percentComplete,
    courseRow.percentComplete,
    row.progress,
    row.progressPercent,
    courseRow.progress,
    courseRow.progressPercent,
  )
  const progress =
    progressRaw != null && progressRaw >= 0
      ? Math.min(100, Math.round(progressRaw))
      : undefined
  let enrollmentId =
    pickString(
      enrollmentMeta?.enrollmentId,
      row.enrollmentId,
      courseRow.enrollmentId,
      asRecord(row.enrollment)?.id,
    ) || null

  if (!enrollmentId && asRecord(row.course)) {
    const enrollmentRowId = pickString(row.id)
    if (enrollmentRowId && enrollmentRowId !== id) {
      enrollmentId = enrollmentRowId
    }
  }

  if (enrollmentId === id) enrollmentId = null

  const accessEnded = pickBool(rowRec.accessEnded, courseRowRec.accessEnded)
  const memberAccess = learnerHasCourseAccess(rowRec, courseRowRec)
  const enrolledResolved =
    !accessEnded
    && (enrolled === true
      || Boolean(enrollmentMeta?.enrolled)
      || Boolean(enrollmentId)
      || memberAccess)

  return {
    id,
    slug: id,
    title,
    category,
    categoryLabel: category,
    instructor,
    lessonCount,
    duration,
    students,
    priceLabel,
    pricing,
    progress,
    enrolled: enrolledResolved,
    thumbnailUrl,
    enrollmentId: enrolledResolved ? enrollmentId : null,
  }
}

export function normalizeCourseDetail(
  raw: unknown,
): CourseDetailBundle | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null

  const listItem = normalizeCourseListItem(body)
  if (!listItem) return null

  let enrollmentId =
    pickString(
      body.enrollmentId,
      asRecord(body.enrollment)?.id,
      body.enrollment_id,
    ) || null

  if (
    !enrollmentId
    && listItem.enrollmentId
    && listItem.enrollmentId !== listItem.id
  ) {
    enrollmentId = listItem.enrollmentId
  }

  if (enrollmentId === listItem.id) enrollmentId = null
  const completedLessonIds = new Set<string>()
  const completedRaw = body.completedLessonIds ?? body.completedLessons
  if (Array.isArray(completedRaw)) {
    for (const id of completedRaw) {
      if (typeof id === 'string') completedLessonIds.add(id)
    }
  }
  const currentLessonId =
    pickString(body.currentLessonId, body.continueLessonId) || null

  const modules = normalizeModules(body, {
    completedIds: completedLessonIds,
    currentLessonId,
  })
  const moduleCount =
    pickNumber(body.totalModules, body.moduleCount, body.modulesCount)
    || modules.length
  const lessonCount = listItem.lessonCount || countLessons(modules)
  const durationMinutes = pickNumber(body.durationMinutes)
  const studyTime =
    durationMinutes > 0
      ? formatDurationMinutes(durationMinutes)
      : listItem.duration

  const priceMinor =
    pickFiniteNumber(body.priceMinorUnits, body.priceMinor) ?? 0
  const priceNgn =
    priceMinor > 0
      ? minorUnitsToNgn(priceMinor)
      : pickNumber(body.priceNgn, body.price)
  const pointsPrice = pickNumber(body.pointsPrice)
  const about = pickString(body.description, body.about, body.summary) || ''
  const learnItems = normalizeStringList(
    body.whatYoullLearn,
    body.learnings,
    body.learnItems,
  )
  const requirements = normalizeStringList(body.requirements, body.requirementItems)
  const instructorName =
    pickString(body.instructorName, body.instructor) || listItem.instructor
  const instructorAvatarUrl =
    pickString(body.instructorAvatarUrl, body.instructorImageUrl) || null
  const currency = pickString(body.currency) || 'NGN'

  const course: CourseDetail = {
    ...listItem,
    lessonCount,
    modules: moduleCount,
    studyTime,
    price: priceNgn,
    priceMinorUnits: priceMinor,
    pointsPrice,
    about,
    learnItems,
    requirements,
    instructorName,
    instructorInitials: instructorInitials(instructorName),
    instructorColor: hashColor(instructorName),
    instructorAvatarUrl,
    certificateEnabled: pickBool(body.certificateEnabled, body.hasCertificate),
    currency,
    enrolled:
      !pickBool(body.accessEnded)
      && (pickBool(body.isEnrolled, body.enrolled)
        || pickBool(body.isPaid)
        || listItem.enrolled === true
        || Boolean(enrollmentId)),
    progress:
      pickFiniteNumber(
        body.percentComplete,
        body.progressPercent,
        listItem.progress,
      ) != null
        ? Math.min(
            100,
            Math.round(
              pickFiniteNumber(
                body.percentComplete,
                body.progressPercent,
                listItem.progress,
              )!,
            ),
          )
        : listItem.progress,
    enrollmentId,
  }

  const resources = collectResourcesFromModules(modules, body)

  let liveLessonId: string | null = pickString(body.liveLessonId) || null
  if (!liveLessonId) {
    for (const mod of modules) {
      const live = mod.lessons.find((l) => l.isLive)
      if (live) {
        liveLessonId = live.id
        break
      }
    }
  }

  return {
    course,
    modules,
    resources,
    enrollmentId,
    liveLessonId,
  }
}

function collectResourcesFromModules(
  modules: CourseModule[],
  body: Record<string, unknown>,
): CourseResource[] {
  const out: CourseResource[] = []
  const modulesRaw = body.modules ?? body.courseModules
  if (Array.isArray(modulesRaw)) {
    for (const modRaw of modulesRaw) {
      const mod = asRecord(modRaw)
      if (!mod) continue
      const moduleTitle = pickString(mod.title, mod.name)
      const lessons = Array.isArray(mod.lessons) ? mod.lessons : []
      for (const lessonRaw of lessons) {
        const lesson = asRecord(lessonRaw)
        if (!lesson) continue
        const resources = lesson.resources ?? lesson.files ?? lesson.attachments
        if (!Array.isArray(resources)) continue
        for (const res of resources) {
          const r = asRecord(res)
          if (!r) continue
          const id = pickString(r.id, r.uploadId) || `res-${out.length}`
          const title = pickString(r.title, r.name) || 'Resource'
          const fileUrl = pickString(r.fileUrl, r.url, r.downloadUrl) || null
          out.push({ id, title, fileUrl, moduleTitle })
        }
      }
    }
  }
  if (out.length === 0) {
    for (const mod of modules) {
      for (const lesson of mod.lessons) {
        if (lesson.downloadable) {
          out.push({
            id: `lesson-${lesson.id}`,
            title: lesson.title,
            moduleTitle: mod.title,
          })
        }
      }
    }
  }
  return out
}

export function normalizeLearningListPage(raw: unknown): LearningListPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const courses = unwrapList(raw)
    .map((item) => normalizeCourseListItem(item))
    .filter((c): c is CourseListItem => c !== null)

  const page = pickNumber(body.page) || 1
  const pageSize =
    pickNumber(body.pageSize, body.limit)
    || (courses.length > 0 ? courses.length : 15)
  const total = pickNumber(body.total) || courses.length
  const totalPages =
    pickNumber(body.totalPages)
    || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return {
    courses,
    page,
    pageSize,
    total,
    totalPages,
    hasNext: pickBool(body.hasNext),
    hasPrevious: pickBool(body.hasPrevious),
  }
}

export function normalizeMyEnrollmentsPage(raw: unknown): LearningListPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const courses = unwrapList(raw)
    .map((item) => {
      const row = asRecord(item)
      if (!row) return null
      const courseRaw = row.course ?? row
      const enrollmentId = pickString(row.id, row.enrollmentId)
      const progress = pickFiniteNumber(
        row.progress,
        row.progressPercent,
        row.completionPercent,
      )
      return normalizeCourseListItem(courseRaw, {
        enrolled: true,
        enrollmentId,
        progress: progress ?? undefined,
      })
    })
    .filter((c): c is CourseListItem => c !== null)

  const page = pickNumber(body.page) || 1
  const pageSize = pickNumber(body.pageSize, body.limit) || 15
  const total = pickNumber(body.total) || courses.length
  const totalPages =
    pickNumber(body.totalPages)
    || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return {
    courses,
    page,
    pageSize,
    total,
    totalPages,
    hasNext: pickBool(body.hasNext),
    hasPrevious: pickBool(body.hasPrevious),
  }
}

export function normalizeLessonDetail(raw: unknown): LessonDetail | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null
  const id = pickString(body.id)
  if (!id) return null
  const title = pickString(body.title) || 'Lesson'
  const lessonType = pickString(body.type, body.lessonType).toUpperCase() || 'TEXT'
  const content = pickString(body.content, body.body, body.text) || ''
  const recording = asRecord(body.recording)
  const videoUrl =
    pickString(
      body.videoUrl,
      body.playbackUrl,
      body.streamUrl,
      recording?.url,
      recording?.playbackUrl,
    ) || null
  const completed = pickBool(body.completed, body.isCompleted)
  const positionSeconds = pickNumber(body.positionSeconds, body.lastPositionSeconds)
  const courseId = pickString(body.courseId, asRecord(body.course)?.id) || null
  const enrollmentId =
    pickString(body.enrollmentId, asRecord(body.enrollment)?.id) || null

  const resources: CourseResource[] = []
  const resRaw = body.resources ?? body.files ?? body.attachments
  if (Array.isArray(resRaw)) {
    for (const res of resRaw) {
      const r = asRecord(res)
      if (!r) continue
      resources.push({
        id: pickString(r.id) || `res-${resources.length}`,
        title: pickString(r.title, r.name) || 'Resource',
        fileUrl: pickString(r.fileUrl, r.url, r.downloadUrl) || null,
      })
    }
  }

  return {
    id,
    title,
    lessonType,
    content,
    videoUrl,
    resources,
    completed,
    positionSeconds,
    courseId,
    enrollmentId,
  }
}

export type BuyCourseResult = {
  checkoutUrl: string | null
  enrolled: boolean
  enrollmentId: string | null
}

export function normalizeBuyCourseResult(raw: unknown): BuyCourseResult {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  return {
    checkoutUrl:
      pickString(body.checkoutUrl, body.authorizationUrl, body.paymentUrl) || null,
    enrolled: pickBool(body.enrolled, body.isEnrolled),
    enrollmentId:
      pickString(body.enrollmentId, asRecord(body.enrollment)?.id) || null,
  }
}

export function normalizeContinueWatching(
  raw: unknown,
): ContinueWatchingItem[] {
  const list = unwrapList(raw)
  return list
    .map((item) => {
      const row = asRecord(item)
      if (!row) return null
      const lessonId = pickString(row.lessonId, row.id, asRecord(row.lesson)?.id)
      const courseId = pickString(
        row.courseId,
        asRecord(row.course)?.id,
      )
      if (!lessonId || !courseId) return null
      const progressPercent = pickFiniteNumber(
        row.progressPercent,
        row.progress,
      )
      const cw: ContinueWatchingItem = {
        lessonId,
        courseId,
        courseTitle:
          pickString(row.courseTitle, asRecord(row.course)?.title) || 'Course',
        lessonTitle:
          pickString(row.lessonTitle, asRecord(row.lesson)?.title) || 'Lesson',
        thumbnailUrl:
          pickString(row.thumbnailUrl, asRecord(row.course)?.thumbnailUrl)
          || null,
      }
      if (progressPercent != null) {
        cw.progressPercent = progressPercent
      }
      return cw
    })
    .filter((x): x is ContinueWatchingItem => x !== null)
}

export function normalizeLiveSession(raw: unknown): LiveSessionState | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null
  return {
    status: pickString(body.status, body.state) || 'unknown',
    joinUrl: pickString(body.joinUrl, body.url, body.meetingUrl) || null,
    replayUrl: pickString(body.replayUrl, body.recordingUrl) || null,
    scheduledAt: pickString(body.scheduledAt, body.startsAt) || null,
  }
}

export function normalizeCertificate(raw: unknown): CourseCertificate | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null
  const id = pickString(body.id)
  if (!id) return null
  return {
    id,
    courseId: pickString(body.courseId, asRecord(body.course)?.id) || '',
    courseTitle:
      pickString(body.courseTitle, asRecord(body.course)?.title) || '',
    issuedAt: pickString(body.issuedAt, body.createdAt) || null,
    downloadUrl:
      pickString(body.downloadUrl, body.pdfUrl, body.fileUrl) || null,
    verifyCode: pickString(body.verifyCode, body.code) || null,
    recipientName:
      pickString(body.recipientName, body.memberName, body.holderName) || null,
    courseDescription:
      pickString(
        body.courseDescription,
        body.description,
        asRecord(body.course)?.about,
      ) || null,
    instructorName:
      pickString(
        body.instructorName,
        body.instructor,
        asRecord(body.course)?.instructorName,
      ) || null,
    imageUrl:
      pickString(
        body.imageUrl,
        body.certificateImageUrl,
        body.previewUrl,
      ) || null,
  }
}

export function normalizeCertificatesList(raw: unknown): CourseCertificate[] {
  return unwrapList(raw)
    .map((item) => normalizeCertificate(item))
    .filter((c): c is CourseCertificate => c !== null)
}

export function courseDetailPath(courseId: string, tab?: string): string {
  if (tab) return `/learning/${courseId}?tab=${tab}`
  return `/learning/${courseId}`
}

export function lessonPath(courseId: string, lessonId: string): string {
  return `/learning/${courseId}/lessons/${lessonId}`
}