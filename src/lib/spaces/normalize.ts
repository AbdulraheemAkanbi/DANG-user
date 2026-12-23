import { formatMemberCountLabel } from '@/lib/format-member-count'
import type { FeedPost, PostLive } from '@/lib/dummy-data'
import type {
  SpaceDetail,
  SpaceListItem,
  SpaceMeeting,
  SpaceMeetingMemberPreview,
  SpaceMember,
  SpaceMemberRole,
} from '@/lib/spaces-data'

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
  for (const key of ['data', 'items', 'spaces', 'results', 'members', 'posts']) {
    const v = root[key]
    if (Array.isArray(v)) return v
    const nested = asRecord(v)
    if (nested) {
      for (const k of ['items', 'spaces', 'results', 'members', 'posts']) {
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

function formatMemberCount(count: number, fallback?: string): string {
  if (fallback) return fallback
  return formatMemberCountLabel(count)
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function hashColor(seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  const colors = ['#7c3aed', '#2563eb', '#ea580c', '#059669', '#db2777', '#C4A484']
  return colors[Math.abs(h) % colors.length]
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function formatTimeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diffMs = Date.now() - then
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso))
}

const COVER_GRADIENT =
  'bg-gradient-to-br from-[#8B7355] via-[#A68B6E] to-[#C4A882]'

export function spaceDetailPath(space: Pick<SpaceListItem, 'id'>): string {
  return `/spaces/${space.id}`
}

function pickSpaceCoverUrl(row: Record<string, unknown>): string | undefined {
  return (
    pickString(
      row.coverImageUrl,
      row.coverUrl,
      row.imageUrl,
      row.thumbnailUrl,
    ) || undefined
  )
}

function membershipStatusOf(
  membership: Record<string, unknown> | null,
  root: Record<string, unknown>,
): string {
  return pickString(membership?.status, root.membershipStatus).toUpperCase()
}

function normalizeSpaceModeratorsFromRow(
  row: Record<string, unknown>,
): SpaceMember[] | undefined {
  if (!Array.isArray(row.moderators)) return undefined
  const list = row.moderators
    .map(normalizeSpaceModeratorPreview)
    .filter((m): m is SpaceMember => m !== null)
  return list.length > 0 ? list : undefined
}

function normalizeSpaceMembershipFields(row: Record<string, unknown>): {
  isMember: boolean
  applicationPending: boolean
  isPrivate: boolean
  spaceType: 'channel' | 'circle'
} {
  const typeRaw = pickString(row.type, row.spaceType, row.kind).toUpperCase()
  const isPrivate = pickBool(row.isPrivate, row.private)
  const membership = asRecord(row.membership)
  const membershipStatus = membershipStatusOf(membership, row)
  const isMember =
    pickBool(row.isMember, row.joined)
    || membershipStatus === 'APPROVED'
  const applicationPending =
    pickBool(row.applicationPending, row.hasPendingApplication)
    || membershipStatus === 'PENDING'

  return {
    isMember,
    applicationPending,
    isPrivate,
    spaceType: typeRaw.includes('CIRCLE') ? 'circle' : 'channel',
  }
}

export function spacePrimaryCtaLabel(
  space: Pick<
    SpaceListItem,
    'isMember' | 'applicationPending' | 'isPrivate' | 'spaceType'
  >,
): string {
  if (space.isMember || space.applicationPending) return 'View space'
  if (space.spaceType === 'circle' && space.isPrivate) return 'Request access'
  return 'Join space'
}

export function normalizeSpaceListItem(raw: unknown): SpaceListItem | null {
  const row = asRecord(raw)
  if (!row) return null

  const id = pickString(row.id)
  if (!id) return null

  const slug = pickString(row.slug, id)
  const name = pickString(row.name, row.title) || 'Space'
  const category = pickString(row.category, row.categoryLabel, 'Community')
  const membersRaw = pickNumber(row.memberCount, row.membersCount, row.member_count)
  const memberCount =
    typeof row.memberCount === 'string'
      ? row.memberCount
      : formatMemberCount(membersRaw)

  const coverTone = pickString(row.coverTone, row.coverClass) || COVER_GRADIENT

  const imageUrl = pickSpaceCoverUrl(row)
  const membership = normalizeSpaceMembershipFields(row)
  const moderators = normalizeSpaceModeratorsFromRow(row)

  return {
    id,
    slug,
    name,
    category,
    memberCount,
    coverTone,
    imageUrl,
    ...membership,
    moderators,
  }
}

export type SpaceListPage = {
  spaces: SpaceListItem[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

/** `GET /spaces` — bare array or `{ items, page, pageSize, total, … }` (incl. under `data`). */
export function normalizeSpaceListPage(raw: unknown): SpaceListPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const spaces = unwrapList(raw)
    .map(normalizeSpaceListItem)
    .filter((s): s is SpaceListItem => s !== null)

  const page = pickNumber(body.page) || 1
  const pageSize =
    pickNumber(body.pageSize, body.limit)
    || (spaces.length > 0 ? spaces.length : 20)
  const total = pickNumber(body.total) || spaces.length
  const totalPages = pickNumber(body.totalPages) || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return {
    spaces,
    page,
    pageSize,
    total,
    totalPages,
    hasNext: pickBool(body.hasNext),
    hasPrevious: pickBool(body.hasPrevious),
  }
}

export function normalizeSpaceList(raw: unknown): SpaceListItem[] {
  return normalizeSpaceListPage(raw).spaces
}

export type SpaceRulesBundle = {
  guidelines: string[]
  headline?: string
}

function normalizeGuidelines(raw: unknown): string[] {
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
  }
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (typeof item === 'string') return item.trim()
      const row = asRecord(item)
      return pickString(row?.text, row?.rule, row?.body, row?.title)
    })
    .filter(Boolean)
}

export function normalizeSpaceDetail(raw: unknown): SpaceDetail | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null

  const listItem = normalizeSpaceListItem(body)
  if (!listItem) return null

  const {
    isMember,
    applicationPending,
    isPrivate,
    spaceType,
  } = normalizeSpaceMembershipFields(body)

  const description = stripHtml(
    pickString(body.description, body.about, body.summary) || '',
  )

  const tagline =
    pickString(body.tagline, body.subtitle, body.shortDescription)
    || description.slice(0, 160)

  const guidelines = normalizeGuidelines(
    body.guidelines ?? body.rules ?? body.guidelinesList,
  )

  const imageUrl = pickSpaceCoverUrl(body) ?? listItem.imageUrl

  const moderators =
    normalizeSpaceModeratorsFromRow(body) ?? listItem.moderators

  const membership = asRecord(body.membership)
  const myRoleRaw = pickString(
    body.myRole,
    membership?.role,
    body.memberRole,
  ).toUpperCase()
  const myRole: SpaceMemberRole | undefined =
    myRoleRaw.includes('MOD')
      ? 'MODERATOR'
      : myRoleRaw
        ? 'MEMBER'
        : undefined

  let pendingPostCount: number | null | undefined
  if (body.pendingPostCount === null) {
    pendingPostCount = null
  } else {
    const n = pickNumber(body.pendingPostCount)
    pendingPostCount = n > 0 || body.pendingPostCount === 0 ? n : undefined
  }

  return {
    ...listItem,
    spaceId: listItem.id,
    tagline,
    description: description || tagline,
    guidelines: guidelines.length > 0 ? guidelines : ['Be respectful and supportive'],
    coverTone: listItem.coverTone,
    imageUrl,
    spaceType,
    isPrivate,
    isMember,
    applicationPending,
    moderators,
    myRole,
    pendingPostCount,
  }
}

export function normalizeSpaceRules(raw: unknown): SpaceRulesBundle {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return { guidelines: [] }

  const guidelines = normalizeGuidelines(
    body.guidelines
    ?? body.publishedRules
    ?? body.rules
    ?? body.postingRules,
  )

  return {
    guidelines,
    headline: pickString(body.headline, body.title) || undefined,
  }
}

/** Moderator shape on space list/detail (`userId`, `displayName`, …). */
export function normalizeSpaceModeratorPreview(raw: unknown): SpaceMember | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.userId, row.id)
  const name = pickString(row.displayName, row.name, row.fullName) || 'Moderator'
  if (!id) return null
  const handleRaw = pickString(row.handle, row.username)
  const handle = handleRaw.startsWith('@') ? handleRaw : handleRaw ? `@${handleRaw}` : '@member'
  const avatarUrl = pickString(row.avatarUrl, row.photoUrl) || undefined
  return {
    id,
    name,
    handle,
    initials: initialsFromName(name),
    color: hashColor(id),
    avatarUrl,
    role: 'moderator',
  }
}

function spaceMemberProfileSource(
  row: Record<string, unknown>,
): Record<string, unknown> {
  const user =
    asRecord(row.user)
    ?? asRecord(row.member)
    ?? row
  const profile = asRecord(user.profile)
  return profile ?? user
}

export function normalizeSpaceMember(raw: unknown): SpaceMember | null {
  const row = asRecord(raw)
  if (!row) return null

  const user =
    asRecord(row.user)
    ?? asRecord(row.member)
    ?? row
  const profile = spaceMemberProfileSource(row)

  const id = pickString(user.id, row.userId, row.memberId, profile.id)
  const name =
    pickString(
      profile.displayName,
      profile.name,
      user.displayName,
      user.name,
      user.fullName,
    ) || 'Member'
  if (!id) return null

  const handleRaw = pickString(profile.handle, user.handle, user.username)
  const handle = handleRaw.startsWith('@') ? handleRaw : handleRaw ? `@${handleRaw}` : '@member'
  const roleRaw = pickString(row.role, user.role).toUpperCase()
  const role = roleRaw.includes('MOD') ? 'moderator' as const : undefined

  const avatarUrl =
    pickString(profile.avatarUrl, user.avatarUrl, user.photoUrl, row.avatarUrl)
    || undefined
  return {
    id,
    name,
    handle,
    bio: pickString(user.bio, user.about) || undefined,
    initials: initialsFromName(name),
    color: hashColor(id),
    avatarUrl,
    role,
  }
}

export function normalizeSpaceMembersPage(raw: unknown): {
  members: SpaceMember[]
  nextCursor: string | null
  hasNext: boolean
} {
  const root = asRecord(raw)
  const list = unwrapList(raw)
  const members = list
    .map(normalizeSpaceMember)
    .filter((m): m is SpaceMember => m !== null)

  const nextCursor =
    root
      ? pickString(root.nextCursor, root.cursor, root.next) || null
      : null
  const hasNext =
    pickBool(root?.hasNext) || Boolean(nextCursor)

  return { members, nextCursor, hasNext }
}

const POST_REACTION_VALUES = new Set([
  'LIKE',
  'PRAY',
  'CELEBRATE',
  'SUPPORT',
])

function pickViewerReaction(
  row: Record<string, unknown>,
): FeedPost['myReaction'] {
  const direct = pickString(row.myReaction, row.viewerReaction)
  if (direct && POST_REACTION_VALUES.has(direct)) {
    return direct as FeedPost['myReaction']
  }
  if (Array.isArray(row.myReactions)) {
    for (const entry of row.myReactions) {
      const type = typeof entry === 'string' ? entry.trim() : ''
      if (type && POST_REACTION_VALUES.has(type)) {
        return type as FeedPost['myReaction']
      }
    }
  }
  if (pickBool(row.likedByMe)) return 'LIKE'
  return undefined
}

function pickPostMediaUrls(row: Record<string, unknown>): string[] {
  const urls: string[] = []
  const push = (raw: string) => {
    const u = raw.trim()
    if (!u || urls.includes(u)) return
    urls.push(u)
  }

  push(pickString(row.coverImageUrl, row.cover_image_url))

  if (Array.isArray(row.mediaUrls)) {
    for (const entry of row.mediaUrls) {
      if (typeof entry === 'string') push(entry)
      else {
        const media = asRecord(entry)
        if (media) {
          push(
            pickString(
              media.url,
              media.mediaUrl,
              media.fileUrl,
              media.thumbnailUrl,
            ),
          )
        }
      }
    }
  }

  const direct = pickString(
    row.mediaUrl,
    row.thumbnailUrl,
    row.imageUrl,
    row.coverUrl,
    row.posterUrl,
  )
  if (direct) push(direct)

  if (!Array.isArray(row.media) || row.media.length === 0) return urls
  for (const item of row.media) {
    const media = asRecord(item)
    if (!media) continue
    push(
      pickString(
        media.url,
        media.mediaUrl,
        media.fileUrl,
        media.thumbnailUrl,
        asRecord(media.asset)?.url,
      ),
    )
  }
  return urls
}

export function normalizeFeedPost(raw: unknown): FeedPost | null {
  const row = asRecord(raw)
  if (!row) return null

  const id = pickString(row.id, row._id, row.postId)
  if (!id) return null

  const authorSrc =
    asRecord(row.author)
    ?? asRecord(row.user)
    ?? asRecord(row.createdBy)
    ?? {}

  const authorProfile = asRecord(authorSrc.profile) ?? {}

  const spaceRec = asRecord(row.space)
  const spaceId = pickString(row.spaceId, spaceRec?.id) || undefined
  const spaceLabel = pickString(
    spaceRec?.name,
    row.spaceName,
    asRecord(row.community)?.name,
  )
  const spaceSlug = pickString(spaceRec?.slug, row.spaceSlug)

  const anonymous = pickBool(row.isAnonymous, row.anonymous)
  const postedAsTeam = pickBool(row.postedAsTeam, row.posted_as_team)

  const authorId = pickString(
    row.authorId,
    row.userId,
    authorSrc.id,
    authorSrc.userId,
  )

  let authorName =
    pickString(
      authorProfile.displayName,
      authorSrc.displayName,
      authorSrc.name,
      authorSrc.fullName,
    ) || 'Sister'
  let handleRaw = pickString(
    authorProfile.handle,
    authorSrc.handle,
    authorSrc.username,
  )
  let resolvedAuthorId = authorId
  const resolvedPostedAsTeam = postedAsTeam

  if (postedAsTeam) {
    authorName = spaceLabel || 'Team'
    handleRaw = spaceSlug || 'space'
    resolvedAuthorId = ''
  }

  const handle = handleRaw.startsWith('@')
    ? handleRaw
    : handleRaw
      ? `@${handleRaw}`
      : ''

  const authorRole = pickString(
    authorSrc.membershipRole,
    authorSrc.spaceRole,
    authorSrc.role,
    row.authorRole,
  )
  const isModerator = authorRole.toUpperCase().includes('MOD')

  const createdAt = pickString(row.createdAt, row.publishedAt, row.created_at)
  const body = stripHtml(pickString(row.body, row.text, row.content, row.caption) || '')

  const colorKey = resolvedAuthorId || spaceId || id

  const tags = Array.isArray(row.tags)
    ? row.tags.map((t) => String(t)).filter(Boolean)
    : Array.isArray(row.hashtags)
      ? row.hashtags.map((t) => String(t)).filter(Boolean)
      : []

  const likes = pickNumber(
    row.likesCount,
    row.likeCount,
    row.reactionsCount,
    row.reactionCount,
  )
  const replies = pickNumber(
    row.repliesCount,
    row.replyCount,
    row.commentsCount,
  )
  const reposts = pickNumber(row.repostsCount, row.repostCount)
  const saves = pickNumber(row.savesCount, row.saveCount, row.bookmarksCount)

  const coverImageUrl =
    pickString(row.coverImageUrl, row.cover_image_url) || undefined
  const mediaUrls = pickPostMediaUrls(row)
  const mediaUrl = mediaUrls[0]
  const live = normalizePostLive(row.live)
  const showNewBadge = pickBool(row.showNewBadge, row.show_new_badge)

  return {
    id,
    author: {
      id: resolvedAuthorId,
      name: authorName,
      handle,
      role: pickString(authorSrc.role, authorSrc.title) || '',
      location: pickString(authorSrc.location, authorSrc.city) || '',
      initials: initialsFromName(authorName),
      color: hashColor(colorKey),
      avatarSrc:
        pickString(
          authorProfile.avatarUrl,
          authorSrc.avatarUrl,
          authorSrc.photoUrl,
        ) || undefined,
    },
    timeAgo: createdAt ? formatTimeAgo(createdAt) : '',
    space: spaceLabel || undefined,
    spaceId,
    body,
    tags,
    hasMedia: mediaUrls.length > 0,
    mediaUrl: mediaUrl || undefined,
    mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
    isModerator,
    likes,
    replies,
    reposts,
    saves,
    views: pickNumber(row.viewsCount, row.viewCount) || undefined,
    verified: pickBool(authorSrc.verified, authorSrc.isVerified),
    anonymous,
    postedAsTeam: resolvedPostedAsTeam,
    live: live ?? undefined,
    isSaved: pickBool(
      row.isSaved,
      row.saved,
      row.savedByMe,
      row.viewerHasSaved,
      row.hasSaved,
    ),
    myReaction: pickViewerReaction(row),
    contentType: pickString(row.contentType, row.type) || undefined,
    title: pickString(row.title, row.headline) || undefined,
    isPinned: pickBool(row.isPinned, row.pinned),
    isNew: pickBool(row.isNew, row.is_new),
    durationSeconds:
      pickNumber(row.durationSeconds, row.duration, row.mediaDuration) || undefined,
    readMinutes:
      pickNumber(row.readMinutes, row.readTimeMinutes, row.readingTimeMinutes)
      || undefined,
    coverImageUrl,
    showNewBadge: showNewBadge || undefined,
  }
}

function normalizePostLive(raw: unknown): PostLive | null {
  const row = asRecord(raw)
  if (!row) return null

  const eventId = pickString(row.eventId, row.id)
  if (!eventId) return null

  const title =
    pickString(row.title, row.name, row.topic) || 'Live session'

  const host = asRecord(row.host) ?? asRecord(row.hostUser)
  const hostProfile = host ? spaceMemberProfileSource(host) : null
  const hostName =
    pickString(
      host?.displayName,
      host?.name,
      hostProfile?.displayName,
      hostProfile?.name,
      row.hostName,
    ) || 'Host'

  const isLive = pickBool(row.isLive)
  const canJoin = pickBool(row.canJoin)
  const joinedCount = pickNumber(
    row.joinedCount,
    row.listenersCount,
    row.participantCount,
  )
  const joinedMembers = (Array.isArray(row.joinedMembers)
    ? row.joinedMembers
    : []
  )
    .map(normalizeMeetingInterestedMember)
    .filter((m): m is NonNullable<typeof m> => m !== null)

  return {
    eventId,
    title,
    hostName,
    isLive,
    canJoin,
    joinedCount,
    joinedMembers,
  }
}

export { normalizeFeedPostsCursorPage as normalizeSpacePostsPage } from '@/lib/posts/feed-page-normalize'

export type SpaceListTab = 'discover' | 'mine'

export function spacesListTabParam(tab: SpaceListTab): string | undefined {
  if (tab === 'mine') return 'mine'
  if (tab === 'discover') return 'discover'
  return undefined
}

export function spacesCategoryParam(category: string): string | undefined {
  if (!category || category === 'All') return undefined
  if (category === 'Finances') return 'Finance'
  return category
}

/** Maps UI feed tabs to `GET /posts/space/{id}` query (`sort`, `tab`). */
export function spacePostsQueryParams(
  uiTab: string,
): { sort?: string; tab?: string } {
  const t = uiTab.toLowerCase()
  if (t === 'trending') return { sort: 'TRENDING' }
  if (t === 'new') return { tab: 'new' }
  if (t === 'media') return { tab: 'media' }
  return {}
}

export function formatMeetingDayBadge(startsAt: string): string {
  const start = new Date(startsAt)
  if (Number.isNaN(start.getTime())) return ''

  const now = new Date()
  const startDay = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  )
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round(
    (startDay.getTime() - today.getTime()) / 86_400_000,
  )

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays === -1) return 'Yesterday'
  return new Intl.DateTimeFormat('en-NG', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(start)
}

function formatMeetingScheduleLabel(startsAt: string): string {
  const start = new Date(startsAt)
  if (Number.isNaN(start.getTime())) return ''

  const dayLabel = formatMeetingDayBadge(startsAt)
  if (!dayLabel) return ''

  const time = new Intl.DateTimeFormat('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(start)

  return `${dayLabel} • ${time}`
}

function normalizeMeetingInterestedMember(
  raw: unknown,
): SpaceMeetingMemberPreview | null {
  const member = normalizeSpaceMember(raw)
  if (member) {
    return {
      id: member.id,
      name: member.name,
      initials: member.initials,
      color: member.color,
      avatarUrl: member.avatarUrl,
    }
  }
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.userId, row.id)
  const name = pickString(row.displayName, row.name) || 'Member'
  if (!id) return null
  return {
    id,
    name,
    initials: initialsFromName(name),
    color: hashColor(id),
    avatarUrl: pickString(row.avatarUrl, row.photoUrl) || undefined,
  }
}

export function normalizeSpaceMeeting(raw: unknown): SpaceMeeting | null {
  const row = asRecord(raw)
  if (!row) return null

  const eventId = pickString(row.eventId, row.id, row.meetingId)
  if (!eventId) return null

  const title =
    pickString(row.title, row.name, row.topic) || 'Upcoming meeting'

  const host = asRecord(row.host) ?? asRecord(row.hostUser)
  const hostProfile = host ? spaceMemberProfileSource(host) : null
  const hostName =
    pickString(
      host?.displayName,
      host?.name,
      hostProfile?.displayName,
      hostProfile?.name,
      row.hostName,
    ) || 'Host'

  const startsAt = pickString(
    row.startsAt,
    row.startAt,
    row.startTime,
    row.scheduledAt,
  )
  const scheduleLabel =
    (startsAt ? formatMeetingScheduleLabel(startsAt) : '') ||
    pickString(row.scheduleLabel, row.timeLabel)

  const state = pickString(row.state).toLowerCase() || 'upcoming'
  const interestedCount = pickNumber(
    row.interestedCount,
    row.interestsCount,
    row.interestCount,
  )
  const interestedMembers = (Array.isArray(row.interestedMembers)
    ? row.interestedMembers
    : []
  )
    .map(normalizeMeetingInterestedMember)
    .filter((m): m is SpaceMeetingMemberPreview => m !== null)

  const remindMe = pickBool(row.remindMe, row.hasReminder, row.reminderSet)

  return {
    eventId,
    title,
    hostName,
    scheduleLabel,
    startsAt: startsAt || undefined,
    state,
    interestedCount,
    interestedMembers,
    remindMe,
  }
}

export function normalizeSpaceMeetingsPage(raw: unknown): {
  meetings: SpaceMeeting[]
} {
  const list = unwrapList(raw)
  const meetings = list
    .map(normalizeSpaceMeeting)
    .filter((m): m is SpaceMeeting => m !== null)
  return { meetings }
}