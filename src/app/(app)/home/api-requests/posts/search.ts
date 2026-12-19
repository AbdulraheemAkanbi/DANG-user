'use client'

import {
  POSTS_SEARCH,
  POSTS_SEARCH_RECENT,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizePostsPage } from '@/lib/posts/thread-normalize'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type PostsSearchSort = 'top' | 'latest'

export type PostsSearchFilters = {
  q?: string
  hashtag?: string
  sort?: PostsSearchSort
  page?: number
  pageSize?: number
  from?: 'following'
  near?: 'me'
  spaceId?: string
}

export const POSTS_SEARCH_DEFAULT_PAGE_SIZE = 20

export type PostSearchRecent = {
  id: string
  label: string
  q?: string
  hashtag?: string
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  const root = asRecord(raw)
  if (!root) return []
  const nested =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root
  for (const key of ['items', 'searches', 'recent', 'data', 'results']) {
    const v = nested[key]
    if (Array.isArray(v)) return v
  }
  return []
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

export function normalizePostSearchRecents(raw: unknown): PostSearchRecent[] {
  const envelope =
    raw && typeof raw === 'object' && 'data' in (raw as object)
      ? (raw as { data: unknown }).data
      : raw

  const items: PostSearchRecent[] = []
  const list = unwrapList(envelope)
  for (let index = 0; index < list.length; index += 1) {
    const item = list[index]
    if (typeof item === 'string') {
      const label = item.trim()
      if (!label) continue
      items.push({
        id: `s-${index}-${label}`,
        label,
        q: label.startsWith('#') ? undefined : label,
        hashtag: label.startsWith('#') ? label.replace(/^#/, '') : undefined,
      })
      continue
    }
    const row = asRecord(item)
    if (!row) continue
    const id = pickString(row.id, row.searchId, row.recentSearchId) || `s-${index}`
    const q = pickString(row.q, row.query, row.term)
    const hashtag = pickString(row.hashtag, row.tag).replace(/^#/, '')
    const label =
      q || (hashtag ? `#${hashtag}` : pickString(row.label, row.display))
    if (!label) continue
    items.push({
      id,
      label,
      q: q || undefined,
      hashtag: hashtag || undefined,
    })
  }
  return items
}

export function usePostsSearchQuery(
  filters: PostsSearchFilters,
  enabled: boolean,
) {
  const request = useRequest()
  const page = filters.page ?? 1
  const pageSize = filters.pageSize ?? POSTS_SEARCH_DEFAULT_PAGE_SIZE
  const q = filters.q?.trim() ?? ''
  const hashtag = filters.hashtag?.trim().replace(/^#/, '') ?? ''

  const hasQuery = Boolean(q || hashtag)

  return useQuery({
    queryKey: [POSTS_SEARCH, { ...filters, page, pageSize }],
    enabled: enabled && hasQuery,
    queryFn: async () => {
      const params: Record<string, string | number> = { page, pageSize }
      if (q) params.q = q
      if (hashtag) params.hashtag = hashtag
      if (filters.sort) params.sort = filters.sort
      if (filters.from) params.from = filters.from
      if (filters.near) params.near = filters.near
      if (filters.spaceId) params.spaceId = filters.spaceId

      const { data } = await request.get<unknown>('/posts/search', { params })
      return normalizePostsPage(data)
    },
  })
}

export function usePostSearchRecentsQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [POSTS_SEARCH_RECENT],
    enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>('/posts/search/recent')
      return normalizePostSearchRecents(data)
    },
  })
}

export function useClearPostSearchRecentsMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.delete('/posts/search/recent')
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [POSTS_SEARCH_RECENT] })
    },
  })
}

export function useRemovePostSearchRecentMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (searchId: string) => {
      await request.delete(
        `/posts/search/recent/${encodeURIComponent(searchId)}`,
      )
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [POSTS_SEARCH_RECENT] })
    },
  })
}