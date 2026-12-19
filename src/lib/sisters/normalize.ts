import { sisterCoverClassForId } from '@/lib/sisters/cover-gradients'
import type { SisterCategory, SisterProfile } from '@/lib/sisters-data'
import type { ProfileInterest } from '@/types/auth'

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickNumber(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function pickBoolean(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return undefined
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function categoryFromRaw(
  raw: Record<string, unknown>,
  profile: Record<string, unknown>,
): Exclude<SisterCategory, 'All'> {
  const interests = profile.interests ?? raw.interests
  if (Array.isArray(interests) && interests.length > 0) {
    const first = interests[0]
    if (typeof first === 'string' && first !== 'All') {
      return first as Exclude<SisterCategory, 'All'>
    }
  }
  const interest = pickString(raw.interest, profile.interest)
  if (interest) return interest as Exclude<SisterCategory, 'All'>
  return 'Networking'
}

export function sisterHandleSlug(handle: string) {
  return handle.replace(/^@/, '').trim()
}

export function sisterProfilePath(sister: Pick<SisterProfile, 'handle' | 'id'>) {
  const slug = sisterHandleSlug(sister.handle)
  return slug ? `/profile/${slug}` : `/profile/${sister.id}`
}

export function normalizeMemberToSisterProfile(raw: unknown): SisterProfile | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const user =
    item.user && typeof item.user === 'object'
      ? (item.user as Record<string, unknown>)
      : item
  const profile =
    user.profile && typeof user.profile === 'object'
      ? (user.profile as Record<string, unknown>)
      : {}

  const id = pickString(item.userId, user.id, item.id)
  if (!id) return null

  const displayName = pickString(
    item.displayName,
    profile.displayName,
    user.displayName,
    `${pickString(profile.firstName)} ${pickString(profile.lastName)}`.trim(),
  )
  const name = displayName || 'Member'
  const handleRaw = pickString(
    item.handle,
    profile.handle,
    user.handle,
  )
  const handle = handleRaw
    ? handleRaw.startsWith('@')
      ? handleRaw
      : `@${handleRaw.replace(/^@/, '')}`
    : ''
  const city = pickString(item.city, profile.city, user.city)
  const country = pickString(item.country, profile.country, user.country)
  const distanceKm = pickNumber(item.distanceKm, user.distanceKm, item.distance)
  const locationParts = [
    city,
    distanceKm != null ? `${distanceKm} km away` : '',
    country,
  ].filter(Boolean)
  const location = locationParts.join(' · ') || country || city || '—'

  const sharedSpaceRaw = pickNumber(item.sharedSpaceCount, user.sharedSpaceCount)
  const recommendationReasons = Array.isArray(item.reasons)
    ? item.reasons
        .map((r) => (typeof r === 'string' ? r.trim() : ''))
        .filter(Boolean)
    : undefined

  return {
    id,
    name,
    handle,
    role: pickString(
      item.industry,
      profile.jobTitle,
      profile.industry,
      user.role,
      'Member',
    ),
    location,
    city: city || undefined,
    category: categoryFromRaw(item, profile),
    initials: initialsFromName(name),
    color: pickString(item.color, profile.avatarColor, user.avatarColor, '#C4A484'),
    headerClass: sisterCoverClassForId(id),
    mutualFriends:
      pickNumber(
        item.mutualFollowCount,
        item.mutualFriends,
        item.mutualCount,
        user.mutualFollowCount,
        user.mutualCount,
      ) ?? 0,
    sharedSpaceCount:
      typeof item.sharedSpaceCount === 'number'
      || typeof user.sharedSpaceCount === 'number'
        ? sharedSpaceRaw ?? 0
        : undefined,
    recommendationReasons:
      recommendationReasons && recommendationReasons.length > 0
        ? recommendationReasons
        : undefined,
    following: pickBoolean(
      item.isFollowedByMe,
      item.viewerFollowing,
      item.isFollowing,
      item.following,
      user.isFollowedByMe,
      user.isFollowing,
      user.viewerFollowing,
    ),
    avatarUrl:
      pickString(item.avatarUrl, profile.avatarUrl, user.avatarUrl) || undefined,
    coverImageUrl:
      pickString(
        item.coverImage,
        item.coverImageUrl,
        profile.coverImageUrl,
        user.coverImageUrl,
      ) || undefined,
  }
}

function memberArrayFromRecord(record: Record<string, unknown>): unknown[] | null {
  for (const key of [
    'items',
    'users',
    'members',
    'results',
    'recommendations',
    'suggestions',
  ]) {
    const value = record[key]
    if (Array.isArray(value)) return value
    if (value && typeof value === 'object') {
      const nested = value as Record<string, unknown>
      const nestedItems =
        nested.items
        ?? nested.users
        ?? nested.members
        ?? nested.results
      if (Array.isArray(nestedItems)) return nestedItems
    }
  }
  return null
}

export function extractMemberList(raw: unknown): SisterProfile[] {
  let list: unknown[] = []
  if (Array.isArray(raw)) list = raw
  else if (raw && typeof raw === 'object') {
    const root = raw as Record<string, unknown>
    const data = root.data
    if (Array.isArray(data)) list = data
    else if (data && typeof data === 'object') {
      list = memberArrayFromRecord(data as Record<string, unknown>) ?? []
    }
    if (list.length === 0) {
      list = memberArrayFromRecord(root) ?? []
    }
  }
  return list
    .map((item) => normalizeMemberToSisterProfile(item))
    .filter((s): s is SisterProfile => s !== null)
}

/** `GET /users/recommendations` — envelope shape may differ from `/users/nearby`. */
export function extractRecommendationsList(raw: unknown): SisterProfile[] {
  return extractMemberList(raw)
}

export type RecommendationsMemberPage = {
  items: SisterProfile[]
  page: number
  pageSize: number
  total: number | null
  hasNext: boolean
}

export function normalizeRecommendationsMemberPage(
  raw: unknown,
  request: { page: number; pageSize: number },
): RecommendationsMemberPage {
  const items = extractRecommendationsList(raw)
  let total: number | null = null
  let page = request.page
  let pageSize = request.pageSize
  let hasNext = false

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const root = raw as Record<string, unknown>
    const data =
      root.data && typeof root.data === 'object' && !Array.isArray(root.data)
        ? (root.data as Record<string, unknown>)
        : root

    total = pickNumber(data.total, data.totalCount, root.total)
    const pageFromApi = pickNumber(data.page)
    const pageSizeFromApi = pickNumber(data.pageSize)
    if (pageFromApi != null) page = pageFromApi
    if (pageSizeFromApi != null) pageSize = pageSizeFromApi

    const hasNextExplicit = pickBoolean(data.hasNext, root.hasNext)
    if (hasNextExplicit != null) {
      hasNext = hasNextExplicit
    } else if (total != null) {
      hasNext = (page - 1) * pageSize + items.length < total
    } else {
      hasNext = items.length >= pageSize
    }
  } else {
    hasNext = items.length >= request.pageSize
  }

  return { items, page, pageSize, total, hasNext }
}

export type RecommendationsPreview = {
  items: SisterProfile[]
  total: number | null
  hasNext: boolean
}

export function normalizeRecommendationsPreview(
  raw: unknown,
  request: { page: number; pageSize: number },
): RecommendationsPreview {
  const page = normalizeRecommendationsMemberPage(raw, request)
  return {
    items: page.items,
    total: page.total,
    hasNext: page.hasNext,
  }
}

export type NearbyMemberPage = {
  items: SisterProfile[]
  page: number
  pageSize: number
  total: number | null
  hasNext: boolean
  basis: string | null
  city: string | null
  radiusKm: number | null
}

export function normalizeNearbyMemberPage(
  raw: unknown,
  request: { page: number; pageSize: number },
): NearbyMemberPage {
  const items = extractMemberList(raw)
  let total: number | null = null
  let page = request.page
  let pageSize = request.pageSize
  let hasNext = false
  let basis: string | null = null
  let city: string | null = null
  let radiusKm: number | null = null

  if (raw && typeof raw === 'object') {
    const root = raw as Record<string, unknown>
    const data =
      root.data && typeof root.data === 'object'
        ? (root.data as Record<string, unknown>)
        : root
    total = pickNumber(data.total, data.totalCount, root.total)
    const pageFromApi = pickNumber(data.page)
    const pageSizeFromApi = pickNumber(data.pageSize)
    if (pageFromApi != null) page = pageFromApi
    if (pageSizeFromApi != null) pageSize = pageSizeFromApi
    const basisRaw = pickString(data.basis)
    basis = basisRaw || null
    const cityRaw = pickString(data.city)
    city = cityRaw || null
    radiusKm = pickNumber(data.radiusKm)

    const hasNextExplicit = pickBoolean(data.hasNext)
    if (hasNextExplicit != null) {
      hasNext = hasNextExplicit
    } else if (total != null) {
      hasNext = (page - 1) * pageSize + items.length < total
    } else {
      hasNext = items.length >= pageSize
    }
  } else {
    hasNext = items.length >= request.pageSize
  }

  return { items, page, pageSize, total, hasNext, basis, city, radiusKm }
}

export type OffsetMemberPage = {
  items: SisterProfile[]
  nextOffset: number | null
  hasMore: boolean
  total: number | null
}

export function normalizeOffsetMemberPage(
  raw: unknown,
  request: { limit: number; offset: number },
): OffsetMemberPage {
  const items = extractMemberList(raw)
  let total: number | null = null
  if (raw && typeof raw === 'object') {
    const root = raw as Record<string, unknown>
    const data =
      root.data && typeof root.data === 'object'
        ? (root.data as Record<string, unknown>)
        : root
    total = pickNumber(data.total, data.totalCount, root.total)
    const pagination =
      data.pagination && typeof data.pagination === 'object'
        ? (data.pagination as Record<string, unknown>)
        : null
    if (total == null && pagination) {
      total = pickNumber(pagination.total)
    }
  }

  const hasMoreFromTotal =
    total != null ? request.offset + items.length < total : null
  const hasMore =
    hasMoreFromTotal
    ?? (items.length >= request.limit)
  const nextOffset = hasMore ? request.offset + items.length : null

  return { items, nextOffset, hasMore, total }
}

export function categoryToNearbyInterest(
  category: SisterCategory,
): ProfileInterest | undefined {
  if (category === 'All') return undefined
  return category as ProfileInterest
}