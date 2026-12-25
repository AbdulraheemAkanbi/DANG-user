'use client'

import * as React from 'react'

import {
  LEARNING_CERTIFICATE_DETAIL,
  LEARNING_CERTIFICATES,
  LEARNING_CONTINUE_WATCHING,
  LEARNING_COURSE_DETAIL,
  LEARNING_COURSES_LIST,
  LEARNING_LESSON_DETAIL,
  LEARNING_LIVE_SESSION,
  LEARNING_MY_ENROLLMENTS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { handleApiError } from '@/lib/api-error'
import { lessonNeighbors } from '@/lib/learning-data'
import type { CourseModule, LearningHubTab } from '@/lib/learning/types'
import {
  normalizeBuyCourseResult,
  normalizeCertificate,
  normalizeCertificatesList,
  normalizeContinueWatching,
  normalizeCourseDetail,
  normalizeLearningListPage,
  normalizeLessonDetail,
  normalizeLiveSession,
  normalizeMyEnrollmentsPage,
} from '@/lib/learning/normalize'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'

export const LEARNING_LIST_DEFAULT_PAGE_SIZE = 15

export type LearningCoursesFilters = {
  category?: string
  q?: string
  page?: number
  pageSize?: number
}

export function useLearningCoursesQuery(
  filters: LearningCoursesFilters = {},
  options?: { enabled?: boolean },
) {
  const request = useRequest()
  const page = filters.page ?? 1
  const pageSize = filters.pageSize ?? LEARNING_LIST_DEFAULT_PAGE_SIZE

  return useQuery({
    queryKey: [LEARNING_COURSES_LIST, filters],
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      const params: Record<string, string | number> = { page, pageSize }
      if (filters.category?.trim()) params.category = filters.category.trim()
      if (filters.q?.trim()) params.q = filters.q.trim()

      const { data } = await request.get<unknown>('/learning/courses', {
        params,
      })
      return normalizeLearningListPage(data)
    },
  })
}

export type MyEnrollmentsFilters = {
  status?: 'ongoing' | 'completed'
  page?: number
  pageSize?: number
}

export function useMyEnrollmentsQuery(
  filters: MyEnrollmentsFilters = {},
  options?: { enabled?: boolean },
) {
  const request = useRequest()
  const page = filters.page ?? 1
  const pageSize = filters.pageSize ?? LEARNING_LIST_DEFAULT_PAGE_SIZE

  return useQuery({
    queryKey: [LEARNING_MY_ENROLLMENTS, filters],
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      const params: Record<string, string | number> = { page, pageSize }
      if (filters.status) params.status = filters.status

      const { data } = await request.get<unknown>('/learning/enrollments/me', {
        params,
      })
      return normalizeMyEnrollmentsPage(data)
    },
  })
}

export function useLearningHubQuery(
  tab: LearningHubTab,
  filters: LearningCoursesFilters & MyEnrollmentsFilters,
) {
  const discover = useLearningCoursesQuery(filters, {
    enabled: tab === 'discover',
  })
  const mine = useMyEnrollmentsQuery(
    {
      page: filters.page,
      pageSize: filters.pageSize,
      status: filters.status,
    },
    { enabled: tab === 'my' },
  )
  return tab === 'discover' ? discover : mine
}

export function useCourseDetailQuery(courseId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [LEARNING_COURSE_DETAIL, courseId],
    enabled: Boolean(courseId),
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/learning/courses/${courseId}`,
      )
      const bundle = normalizeCourseDetail(data)
      if (!bundle) throw new Error('Course not found')
      return bundle
    },
  })
}

async function fetchLessonDetail(
  request: ReturnType<typeof useRequest>,
  lessonId: string,
) {
  const { data } = await request.get<unknown>(`/learning/lessons/${lessonId}`)
  const lesson = normalizeLessonDetail(data)
  if (!lesson) throw new Error('Lesson not found')
  return lesson
}

export function useLessonDetailQuery(lessonId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [LEARNING_LESSON_DETAIL, lessonId],
    enabled: Boolean(lessonId),
    placeholderData: keepPreviousData,
    staleTime: 120_000,
    queryFn: () => fetchLessonDetail(request, lessonId!),
  })
}

/** Warm prev/next lesson payloads so in-player navigation stays instant. */
export function usePrefetchAdjacentLessons(
  modules: CourseModule[] | undefined,
  lessonId: string,
) {
  const request = useRequest()
  const queryClient = useQueryClient()

  React.useEffect(() => {
    if (!modules?.length) return
    const { prev, next } = lessonNeighbors(modules, lessonId)
    const prefetch = (id: string) =>
      queryClient.prefetchQuery({
        queryKey: [LEARNING_LESSON_DETAIL, id],
        queryFn: () => fetchLessonDetail(request, id),
        staleTime: 120_000,
      })
    if (prev) void prefetch(prev)
    if (next) void prefetch(next)
  }, [modules, lessonId, queryClient, request])
}

export function useContinueWatchingQuery(options?: { enabled?: boolean }) {
  const request = useRequest()

  return useQuery({
    queryKey: [LEARNING_CONTINUE_WATCHING],
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      const { data } = await request.get<unknown>('/learning/continue-watching')
      return normalizeContinueWatching(data)
    },
  })
}

export function useLessonLiveQuery(lessonId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [LEARNING_LIVE_SESSION, lessonId],
    enabled: Boolean(lessonId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/learning/lessons/${lessonId}/live`,
      )
      return normalizeLiveSession(data)
    },
  })
}

export function useLessonReplayQuery(
  lessonId: string | null,
  options?: { enabled?: boolean },
) {
  const request = useRequest()
  const enabled = (options?.enabled ?? true) && Boolean(lessonId)

  return useQuery({
    queryKey: [LEARNING_LIVE_SESSION, lessonId, 'replay'],
    enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/learning/lessons/${lessonId}/replay`,
      )
      const body = data as Record<string, unknown>
      const url =
        typeof body?.replayUrl === 'string'
          ? body.replayUrl
          : typeof (body as { data?: { replayUrl?: string } })?.data?.replayUrl
            === 'string'
            ? (body as { data: { replayUrl: string } }).data.replayUrl
            : null
      return { replayUrl: url }
    },
  })
}

export function useMyCertificatesQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [LEARNING_CERTIFICATES],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/learning/certificates/me', {
        params: { page: 1, pageSize: 50 },
      })
      return normalizeCertificatesList(data)
    },
  })
}

export function useCertificateDetailQuery(certificateId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [LEARNING_CERTIFICATE_DETAIL, certificateId],
    enabled: Boolean(certificateId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/learning/certificates/${certificateId}`,
      )
      const cert = normalizeCertificate(data)
      if (!cert) throw new Error('Certificate not found')
      return cert
    },
  })
}

async function invalidateLearningCourse(
  queryClient: ReturnType<typeof useQueryClient>,
  courseId: string,
) {
  await queryClient.invalidateQueries({ queryKey: [LEARNING_COURSES_LIST] })
  await queryClient.invalidateQueries({ queryKey: [LEARNING_MY_ENROLLMENTS] })
  await queryClient.invalidateQueries({
    queryKey: [LEARNING_COURSE_DETAIL, courseId],
  })
  await queryClient.invalidateQueries({ queryKey: [LEARNING_CONTINUE_WATCHING] })
}

export function useEnrollCourseMutation(courseId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { data } = await request.post<unknown>(
        `/learning/courses/${courseId}/enroll`,
      )
      return normalizeBuyCourseResult(data)
    },
    onSuccess: async () => {
      await invalidateLearningCourse(queryClient, courseId)
      toast.success('You’re enrolled!')
    },
    onError: (error) => {
      handleApiError(error, { fallback: 'Could not enroll in this course.' })
    },
  })
}

export type BuyCoursePayload = {
  payWith: 'MONEY' | 'POINTS'
  provider?: 'PAYSTACK' | 'FLUTTERWAVE' | 'STRIPE'
  method?: string
  savedCardId?: string
  saveCard?: boolean
}

export function useBuyCourseMutation(courseId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: BuyCoursePayload) => {
      const { data } = await request.post<unknown>(
        `/learning/courses/${courseId}/buy`,
        payload,
      )
      return normalizeBuyCourseResult(data)
    },
    onSuccess: async (result) => {
      if (result.enrolled && !result.checkoutUrl) {
        await invalidateLearningCourse(queryClient, courseId)
        toast.success('Payment complete — you’re enrolled!')
      }
    },
    onError: (error) => {
      handleApiError(error, { fallback: 'Could not complete purchase.' })
    },
  })
}

export function useSaveLessonPositionMutation(lessonId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async (positionSeconds: number) => {
      await request.post(`/learning/lessons/${lessonId}/position`, {
        positionSeconds,
      })
    },
  })
}

export function useCompleteLessonMutation(
  enrollmentId: string,
  lessonId: string,
  courseId: string,
) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { data } = await request.post<unknown>(
        `/learning/enrollments/${enrollmentId}/lessons/${lessonId}/complete`,
      )
      return data
    },
    onSuccess: async () => {
      await invalidateLearningCourse(queryClient, courseId)
      await queryClient.invalidateQueries({
        queryKey: [LEARNING_LESSON_DETAIL, lessonId],
      })
      await queryClient.invalidateQueries({ queryKey: [LEARNING_CERTIFICATES] })
      toast.success('Lesson marked complete')
    },
    onError: (error) => {
      handleApiError(error, { fallback: 'Could not mark lesson complete.' })
    },
  })
}

export function useJoinLiveSessionMutation(lessonId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { data } = await request.post<unknown>(
        `/learning/lessons/${lessonId}/live/join`,
      )
      return normalizeLiveSession(data)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [LEARNING_LIVE_SESSION, lessonId],
      })
    },
    onError: (error) => {
      handleApiError(error, { fallback: 'Could not join live session.' })
    },
  })
}