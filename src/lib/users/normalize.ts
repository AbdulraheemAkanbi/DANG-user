import type { AuthUser } from '@/types/auth'
import type {
  NormalizedConnectionUser,
  UserConnectionsPage,
  UserSearchHit,
} from '@/types/users'
import { formatProfileJoinedLabel } from '@/lib/dates/format-member-joined'
import type { ProfileLink, ProfileRecord, ProfileTier } from '@/lib/profile-data'

const AVATAR_COLORS = ['#C4A484', '#D4B896', '#C9B8A8', '#A8C5E8', '#E8B4B8']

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

function colorFromId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash + id.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length
  }
  return AVATAR_COLORS[hash]
}

function handleSlugFromHandle(handle: string) {
  return handle.replace(/^@/, '').trim()
}

function formatMemberRole(value: string) {
  const v = value.trim()
  if (!v) return 'Member'
  if (v.toUpperCase() === 'MEMBER') return 'Member'
  return v
}

function tiersFromUser(
  membershipTier?: string,
  innerCircle?: boolean,
): ProfileTier[] {
  const tiers: ProfileTier[] = []
  const tier = membershipTier?.toUpperCase() ?? ''
  if (innerCircle) tiers.push('inner_circle')
  if (tier.includes('FOUND')) {
    tiers.push('founding')
  } else if (tier.includes('GROWTH')) {
    tiers.push('growth')
  } else if (tier === 'FREE' || tier === '' || tier === 'MEMBER') {
    tiers.push('member')
  }
  return tiers
}

function linksFromProfile(profile: Record<string, unknown> | undefined): ProfileLink[] {
  if (!profile) return []
  const rawLinks = profile.links
  const website = pickString(profile.websiteUrl)
  const out: ProfileLink[] = []
  if (Array.isArray(rawLinks)) {
    rawLinks.forEach((url, index) => {
      if (typeof url === 'string' && url.trim()) {
        out.push({ id: String(index), label: 'Link', url: url.trim() })
      }
    })
  }
  if (website && !out.some((l) => l.url === website)) {
    out.unshift({ id: 'web', label: 'Website', url: website })
  }
  return out
}

function profileRecordFromParts(input: {
  id: string
  email?: string
  createdAt?: string | null
  membershipTier?: string
  innerCircle?: boolean
  profile?: Record<string, unknown>
  root?: Record<string, unknown>
  viewerFollowing?: boolean
}): ProfileRecord {
  const profile = input.profile ?? {}
  const root = input.root ?? {}
  const displayName = pickString(
    profile.displayName,
    `${pickString(profile.firstName)} ${pickString(profile.lastName)}`.trim(),
  )
  const name =
    displayName
    || pickString(profile.firstName, profile.lastName)
    || 'Member'
  const handleRaw = pickString(profile.handle, 'member')
  const handleSlug = handleSlugFromHandle(handleRaw)
  const city = pickString(profile.city)
  const country = pickString(profile.country)
  const location = [city, country].filter(Boolean).join(', ') || '—'
  const interests = Array.isArray(profile.interests)
    ? profile.interests.filter((i): i is string => typeof i === 'string')
  : []

  const followersCount =
    pickNumber(
      root.followersCount,
      root.followerCount,
      profile.followersCount,
    )
    ?? 0
  const followingCount =
    pickNumber(
      root.followingCount,
      profile.followingCount,
    )
    ?? 0

  return {
    id: input.id,
    handleSlug,
    name,
    handle: handleRaw.startsWith('@') ? handleRaw : `@${handleSlug}`,
    role: formatMemberRole(
      pickString(profile.jobTitle, profile.industry, pickString(root.role), 'Member'),
    ),
    bio: pickString(profile.bio, ''),
    location,
    joined: formatProfileJoinedLabel(input.createdAt ?? null),
    initials: initialsFromName(name),
    color: colorFromId(input.id),
    avatarSrc: pickString(profile.avatarUrl) || undefined,
    coverImageSrc: pickString(profile.coverImageUrl) || undefined,
    verified: Boolean(pickBoolean(root.isEmailVerified) ?? true),
    tiers: tiersFromUser(input.membershipTier, input.innerCircle),
    links: linksFromProfile(profile),
    followingCount,
    followersCount,
    mutualCount:
      pickNumber(root.mutualCount, root.mutualsCount) ?? 0,
    spacesInCommonCount:
      pickNumber(root.spacesInCommonCount) ?? 0,
    postCount: pickNumber(root.postCount) ?? 0,
    coverClass: 'bg-gradient-to-br from-primary-400 via-primary-500 to-[#B8A8E8]',
    businessCardTitle: 'Business card',
    businessCardSubtitle: pickString(profile.jobTitle, name),
    hasBusinessCard: Boolean(profile.runsBusiness),
    viewerFollowing: input.viewerFollowing,
    faithTradition:
      pickString(profile.faithTradition, root.faithTradition) || undefined,
    about: interests.length
      ? {
          aboutParagraph: pickString(profile.bio, ''),
          website: pickString(profile.websiteUrl) || undefined,
          businessLine: pickString(profile.jobTitle) || undefined,
          interests,
          membershipBadges: [],
        }
      : undefined,
  }
}

export function authUserToProfileRecord(user: AuthUser): ProfileRecord {
  return profileRecordFromParts({
    id: user.id,
    email: user.email,
    membershipTier: user.membershipTier,
    innerCircle: user.innerCircle,
    createdAt: user.createdAt,
    profile: user.profile as Record<string, unknown> | undefined,
    root: user as unknown as Record<string, unknown>,
  })
}

export function publicUserToProfileRecord(raw: unknown): ProfileRecord | null {
  if (!raw || typeof raw !== 'object') return null
  const root = raw as Record<string, unknown>
  const id = pickString(root.id, root.userId)
  if (!id) return null
  const profile =
    root.profile && typeof root.profile === 'object'
      ? (root.profile as Record<string, unknown>)
      : root
  const viewerFollowing = pickBoolean(
    root.isFollowedByMe,
    root.viewerFollowing,
    root.isFollowing,
    root.following,
    profile.isFollowedByMe,
    profile.viewerFollowing,
    profile.isFollowing,
  )
  return profileRecordFromParts({
    id,
    createdAt: pickString(root.createdAt),
    membershipTier: pickString(root.membershipTier),
    innerCircle: pickBoolean(root.innerCircle),
    profile,
    root,
    viewerFollowing,
  })
}

export function normalizeConnectionUser(raw: unknown): NormalizedConnectionUser | null {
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
  const id = pickString(user.id, item.id)
  if (!id) return null
  const displayName = pickString(
    profile.displayName,
    user.displayName,
    `${pickString(profile.firstName, user.firstName)} ${pickString(profile.lastName, user.lastName)}`.trim(),
  )
  const name = displayName || 'Member'
  const handleRaw = pickString(profile.handle, user.handle, 'member')
  const handleSlug = handleSlugFromHandle(handleRaw)
  const city = pickString(profile.city, user.city)
  const country = pickString(profile.country, user.country)
  const location = [city, country].filter(Boolean).join(', ') || '—'

  return {
    id,
    name,
    handle: handleRaw.startsWith('@') ? handleRaw : `@${handleSlug}`,
    handleSlug,
    role: formatMemberRole(
      pickString(profile.jobTitle, profile.industry, user.role, 'Member'),
    ),
    location,
    initials: initialsFromName(name),
    color: colorFromId(id),
    avatarUrl: pickString(profile.avatarUrl, user.avatarUrl) || undefined,
    following: pickBoolean(
      item.isFollowedByMe,
      item.viewerFollowing,
      item.isFollowing,
      item.following,
      user.isFollowedByMe,
      user.viewerFollowing,
      user.isFollowing,
    ),
    mutualCount:
      pickNumber(item.mutualCount, user.mutualCount) ?? undefined,
  }
}

export function normalizeConnectionsPage(raw: unknown): UserConnectionsPage {
  if (Array.isArray(raw)) {
    const items = raw
      .map((item) => normalizeConnectionUser(item))
      .filter((u): u is NormalizedConnectionUser => u !== null)
    return { items, nextCursor: null, hasMore: false }
  }
  if (!raw || typeof raw !== 'object') {
    return { items: [], nextCursor: null, hasMore: false }
  }
  const root = raw as Record<string, unknown>
  const data =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root
  const listRaw =
    data.items
    ?? data.users
    ?? data.followers
    ?? data.following
    ?? data.results
  const list = Array.isArray(listRaw) ? listRaw : []
  const items = list
    .map((item) => normalizeConnectionUser(item))
    .filter((u): u is NormalizedConnectionUser => u !== null)

  const pagination =
    data.pagination && typeof data.pagination === 'object'
      ? (data.pagination as Record<string, unknown>)
      : null
  const nextCursor =
    pickString(
      data.nextCursor,
      data.cursor,
      pagination?.nextCursor,
      pagination?.cursor,
    ) || null
  const hasMore =
    pickBoolean(pagination?.hasNext)
    ?? pickBoolean(data.hasNext)
    ?? Boolean(nextCursor)

  return { items, nextCursor, hasMore }
}

export function normalizeUserSearchHits(raw: unknown): UserSearchHit[] {
  let list: unknown[] = []
  if (Array.isArray(raw)) list = raw
  else if (raw && typeof raw === 'object') {
    const root = raw as Record<string, unknown>
    const data = root.data
    if (Array.isArray(data)) list = data
    else if (data && typeof data === 'object') {
      const inner = data as Record<string, unknown>
      const items = inner.items ?? inner.users ?? inner.results
      if (Array.isArray(items)) list = items
    } else {
      const items = root.items ?? root.users ?? root.results
      if (Array.isArray(items)) list = items
    }
  }
  return list
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const user =
        row.user && typeof row.user === 'object'
          ? (row.user as Record<string, unknown>)
          : row
      const profile =
        user.profile && typeof user.profile === 'object'
          ? (user.profile as Record<string, unknown>)
          : {}
      const id = pickString(user.id, row.id)
      const handleSlug = handleSlugFromHandle(
        pickString(profile.handle, user.handle),
      )
      if (!id) return null
      return { id, handleSlug: handleSlug || id }
    })
    .filter((h): h is UserSearchHit => h !== null)
}

export function connectionUserToSisterProfile(
  user: NormalizedConnectionUser,
): import('@/lib/sisters-data').SisterProfile {
  return {
    id: user.id,
    name: user.name,
    handle: user.handle,
    role: user.role,
    location: user.location,
    category: 'Networking',
    initials: user.initials,
    color: user.color,
    headerClass: 'bg-gradient-to-br from-primary-400 to-primary-600',
    mutualFriends: user.mutualCount ?? 0,
    following: user.following,
  }
}

export function normalizeBlockedUsers(raw: unknown): NormalizedConnectionUser[] {
  const list = extractMemberList(raw)
  return list
    .map((item) => normalizeConnectionUser(item))
    .filter((u): u is NormalizedConnectionUser => u !== null)
}

function extractMemberList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  if (!raw || typeof raw !== 'object') return []
  const root = raw as Record<string, unknown>
  const data =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root
  const listRaw =
    data.items
    ?? data.users
    ?? data.blocked
    ?? data.results
    ?? data.blockedUsers
  if (Array.isArray(listRaw)) return listRaw
  if (Array.isArray(data)) return data as unknown[]
  return []
}

export function normalizeReportReasons(raw: unknown): string[] {
  const envelope =
    raw && typeof raw === 'object' && 'data' in (raw as object)
      ? (raw as { data: unknown }).data
      : raw
  let list: unknown[] = []
  if (Array.isArray(envelope)) list = envelope
  else if (envelope && typeof envelope === 'object') {
    const root = envelope as Record<string, unknown>
    const inner = root.reasons ?? root.items ?? root.labels
    if (Array.isArray(inner)) list = inner
  }
  return list
    .map((item) => {
      if (typeof item === 'string' && item.trim()) return item.trim()
      if (item && typeof item === 'object') {
        const row = item as Record<string, unknown>
        return pickString(row.label, row.reason, row.name, row.title)
      }
      return ''
    })
    .filter(Boolean)
}