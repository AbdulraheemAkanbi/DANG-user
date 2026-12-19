'use client'

import { POSTS_TRENDING } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { spaceDetailPath } from '@/lib/spaces/normalize'
import { useQuery } from '@tanstack/react-query'

export type TrendingSpaceItem = {
  id: string
  name: string
  slug: string
  coverImageUrl?: string
  newMembers: number
}

export type TrendingHashtagItem = {
  tag: string
  postCount?: number
}

export type TrendingInDang = {
  spaces: TrendingSpaceItem[]
  hashtags: TrendingHashtagItem[]
}

export type TrendingAsideRow = {
  id: string
  title: string
  meta: string
  href: string
}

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
  }
  return 0
}

export function normalizeTrendingInDang(raw: unknown): TrendingInDang {
  const body = unwrap(raw) ?? {}
  const spacesRaw = Array.isArray(body.spaces) ? body.spaces : []
  const hashtagsRaw = Array.isArray(body.hashtags) ? body.hashtags : []

  const spaces = spacesRaw
    .map((item): TrendingSpaceItem | null => {
      const row = asRecord(item)
      if (!row) return null
      const id = pickString(row.id)
      const name = pickString(row.name)
      if (!id || !name) return null
      const coverImageUrl = pickString(row.coverImageUrl) || undefined
      return {
        id,
        name,
        slug: pickString(row.slug) || id,
        coverImageUrl,
        newMembers: pickNumber(row.newMembers, row.memberCount),
      }
    })
    .filter((s): s is TrendingSpaceItem => s !== null)

  const hashtags = hashtagsRaw
    .map((item): TrendingHashtagItem | null => {
      if (typeof item === 'string' && item.trim()) {
        const tag = item.trim().replace(/^#/, '')
        return tag ? { tag } : null
      }
      const row = asRecord(item)
      if (!row) return null
      const tag = pickString(row.tag, row.name, row.hashtag).replace(/^#/, '')
      if (!tag) return null
      const postCount = pickNumber(row.postCount, row.postsCount, row.count)
      return {
        tag,
        postCount: postCount > 0 ? postCount : undefined,
      }
    })
    .filter((h): h is TrendingHashtagItem => h !== null)

  return { spaces, hashtags }
}

function formatCompactCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(n)
}

function spaceTrendingMeta(newMembers: number) {
  if (newMembers > 0) {
    const label =
      newMembers === 1 ? '1 new member' : `${formatCompactCount(newMembers)} new members`
    return `${label} · Trending`
  }
  return 'Trending'
}

function hashtagTrendingMeta(postCount?: number) {
  if (postCount && postCount > 0) {
    return `${formatCompactCount(postCount)} posts · Trending`
  }
  return 'Trending'
}

import { postsSearchHashtagPath } from '@/lib/posts/search-routes'

export { postsSearchHashtagPath } from '@/lib/posts/search-routes'

export function trendingAsideRows(data: TrendingInDang): TrendingAsideRow[] {
  const rows: TrendingAsideRow[] = []

  if (data.spaces.length > 0) {
    for (const space of data.spaces) {
      rows.push({
        id: `space-${space.id}`,
        title: space.name,
        meta: spaceTrendingMeta(space.newMembers),
        href: spaceDetailPath(space),
      })
    }
  }

  if (data.hashtags.length > 0) {
    for (const hashtag of data.hashtags) {
      const display = hashtag.tag.startsWith('#')
        ? hashtag.tag
        : `#${hashtag.tag}`
      rows.push({
        id: `tag-${hashtag.tag}`,
        title: display,
        meta: hashtagTrendingMeta(hashtag.postCount),
        href: postsSearchHashtagPath(hashtag.tag, 'latest'),
      })
    }
  }

  return rows
}

export function useTrendingInDangQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [POSTS_TRENDING],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/posts/trending')
      return normalizeTrendingInDang(data)
    },
    staleTime: 60_000,
  })
}
