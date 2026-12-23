'use client'

import {
  HELP_ARTICLE,
  HELP_CATEGORIES,
  HELP_CATEGORY,
  HELP_SEARCH,
  SUPPORT_REPLY_TIME,
  SUPPORT_TICKET,
  SUPPORT_TICKET_COUNTS,
  SUPPORT_TICKETS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  mapRequestsTabToApiStatus,
  normalizeHelpArticle,
  normalizeHelpCategories,
  normalizeHelpCategoryDetail,
  normalizeHelpSearch,
  normalizeSupportReplyTime,
  normalizeSupportTicketCounts,
  normalizeSupportTicketDetail,
  normalizeSupportTicketsList,
  normalizeSupportTicketsPage,
} from '@/lib/help/normalize'
import type { RequestsTabFilter } from '@/lib/help-data'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCookie } from 'cookies-next'

import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'

function hasAuth() {
  return Boolean(getCookie(AUTH_ACCESS_COOKIE))
}

export function invalidateSupportTickets(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: [SUPPORT_TICKETS] }),
    queryClient.invalidateQueries({ queryKey: [SUPPORT_TICKET] }),
    queryClient.invalidateQueries({ queryKey: [SUPPORT_TICKET_COUNTS] }),
  ])
}

export function useHelpCategoriesQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [HELP_CATEGORIES],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/help/categories')
      return normalizeHelpCategories(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 120_000,
  })
}

export function useHelpCategoryQuery(categoryId: string, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [HELP_CATEGORY, categoryId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/help/categories/${encodeURIComponent(categoryId)}`,
      )
      return normalizeHelpCategoryDetail(data, categoryId)
    },
    enabled: hasAuth() && enabled && Boolean(categoryId),
    staleTime: 60_000,
  })
}

export function useHelpArticleQuery(articleId: string | null, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [HELP_ARTICLE, articleId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/help/articles/${encodeURIComponent(articleId!)}`,
      )
      return normalizeHelpArticle(data)
    },
    enabled: hasAuth() && enabled && Boolean(articleId),
    staleTime: 60_000,
  })
}

export function useHelpSearchQuery(
  query: string,
  page = 1,
  pageSize = 10,
  enabled = true,
) {
  const request = useRequest()
  const q = query.trim()

  return useQuery({
    queryKey: [HELP_SEARCH, q, page, pageSize],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/help/search', {
        params: { q, page, pageSize },
      })
      return normalizeHelpSearch(data, page, pageSize)
    },
    enabled: hasAuth() && enabled && q.length >= 2,
    staleTime: 30_000,
  })
}

export function useHelpArticleFeedbackMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (input: { articleId: string; helpful: boolean }) => {
      await request.post(
        `/help/articles/${encodeURIComponent(input.articleId)}/feedback`,
        { helpful: input.helpful },
      )
    },
  })
}

export function useSupportReplyTimeQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [SUPPORT_REPLY_TIME],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/support/reply-time')
      return normalizeSupportReplyTime(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 300_000,
  })
}

export function useSupportTicketCountsQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [SUPPORT_TICKET_COUNTS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/support/tickets/counts')
      return normalizeSupportTicketCounts(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useSupportTicketsQuery(
  tab: RequestsTabFilter,
  search: string,
  page: number,
  pageSize: number,
  enabled = true,
) {
  const request = useRequest()
  const status = mapRequestsTabToApiStatus(tab)
  const q = search.trim()
  const safePage = Math.max(1, page)
  const safePageSize = Math.max(1, pageSize)

  return useQuery({
    queryKey: [SUPPORT_TICKETS, tab, q, safePage, safePageSize],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/support/tickets', {
        params: {
          page: safePage,
          pageSize: safePageSize,
          ...(status ? { status } : {}),
          ...(q ? { q } : {}),
        },
      })
      return normalizeSupportTicketsPage(data, safePage, safePageSize)
    },
    enabled: hasAuth() && enabled,
    staleTime: 20_000,
  })
}

export function useSupportTicketsPreviewQuery(limit = 2, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [SUPPORT_TICKETS, 'preview', limit],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/support/tickets', {
        params: { page: 1, pageSize: limit },
      })
      return normalizeSupportTicketsList(data)
    },
    enabled: hasAuth() && enabled,
    staleTime: 30_000,
  })
}

export function useSupportTicketQuery(ticketId: string, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [SUPPORT_TICKET, ticketId],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/support/tickets/${encodeURIComponent(ticketId)}`,
      )
      return normalizeSupportTicketDetail(data)
    },
    enabled: hasAuth() && enabled && Boolean(ticketId),
    staleTime: 15_000,
  })
}

export type CreateSupportTicketInput = {
  body: string
  subject?: string
  categoryId?: string
  attachmentUploadIds?: string[]
  source?: 'APP' | 'HELP_CENTRE'
}

export function useCreateSupportTicketMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateSupportTicketInput) => {
      const { data } = await request.post<unknown>('/support/tickets', {
        body: input.body,
        subject: input.subject?.trim() || undefined,
        categoryId: input.categoryId || undefined,
        attachmentUploadIds: input.attachmentUploadIds?.length
          ? input.attachmentUploadIds
          : undefined,
        source: input.source ?? 'HELP_CENTRE',
      })
      const detail = normalizeSupportTicketDetail(data)
      if (detail) return detail
      const row = normalizeSupportTicketsList(
        Array.isArray(data) ? data : [data],
      )[0]
      return row ?? null
    },
    onSuccess: async () => {
      await invalidateSupportTickets(queryClient)
    },
  })
}

export function useSupportTicketMessageMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: {
      ticketId: string
      body: string
      attachmentUploadIds?: string[]
    }) => {
      const { data } = await request.post<unknown>(
        `/support/tickets/${encodeURIComponent(input.ticketId)}/messages`,
        {
          body: input.body,
          attachmentUploadIds: input.attachmentUploadIds?.length
            ? input.attachmentUploadIds
            : undefined,
        },
      )
      return data
    },
    onSuccess: async (_data, variables) => {
      await invalidateSupportTickets(queryClient)
      await queryClient.invalidateQueries({
        queryKey: [SUPPORT_TICKET, variables.ticketId],
      })
    },
  })
}

export async function fetchSupportAttachmentUrl(
  request: ReturnType<typeof useRequest>,
  attachmentId: string,
): Promise<string> {
  const { data } = await request.get<unknown>(
    `/support/attachments/${encodeURIComponent(attachmentId)}`,
  )
  const root = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const nested =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root
  const url =
    (typeof nested.url === 'string' && nested.url)
    || (typeof nested.downloadUrl === 'string' && nested.downloadUrl)
    || (typeof root.url === 'string' && root.url)
  if (!url) throw new Error('Could not open attachment.')
  return url
}