import { formatMemberCountLabel } from '@/lib/format-member-count'
import type { ProfileSpaceItem } from '@/types/profile-relationships'

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function pickNumber(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function formatMemberCount(count: number | null) {
  if (count == null) return '—'
  return formatMemberCountLabel(count)
}

export function normalizeProfileSpaceItem(raw: unknown): ProfileSpaceItem | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const space =
    item.space && typeof item.space === 'object'
      ? (item.space as Record<string, unknown>)
      : item.group && typeof item.group === 'object'
        ? (item.group as Record<string, unknown>)
        : item.circle && typeof item.circle === 'object'
          ? (item.circle as Record<string, unknown>)
          : item

  const id = pickString(space.id, item.id, space.slug, item.slug)
  const slug = pickString(space.slug, item.slug, id)
  const name = pickString(space.name, space.title, item.name, item.title)
  if (!id || !name) return null

  const category = pickString(
    space.category,
    item.category,
    space.categoryLabel,
    item.type,
    'Community',
  )
  const countNested =
    asRecord(space._count) ?? asRecord(item._count) ?? asRecord(space.stats)
  const membersRaw = pickNumber(
    space.memberCount,
    space.membersCount,
    space.member_count,
    space.activeMemberCount,
    space.totalMembers,
    item.memberCount,
    item.membersCount,
    countNested?.members,
    countNested?.memberCount,
    countNested?.membersCount,
  )
  const memberCount =
    typeof space.memberCount === 'string'
      ? space.memberCount
      : typeof item.memberCount === 'string'
        ? item.memberCount
        : formatMemberCount(membersRaw)

  const kindRaw = pickString(item.kind, space.kind, item.type, space.type)
  const coverTone = pickString(
    space.coverTone,
    item.coverTone,
    'bg-gradient-to-br from-[#8B7355] via-[#A68B6E] to-[#C4A882]',
  )

  const coverImage = pickString(
    space.coverImageUrl,
    space.coverUrl,
    item.coverImageUrl,
    space.imageUrl,
  )

  return {
    id,
    slug,
    name,
    memberCount,
    category,
    coverTone,
    kind: kindRaw || undefined,
    coverImageUrl: coverImage || undefined,
  }
}

function extractSpaceList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  if (!raw || typeof raw !== 'object') return []
  const root = raw as Record<string, unknown>
  const data =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root
  const spacesList = Array.isArray(data.spaces) ? data.spaces : []
  const circlesList = Array.isArray(data.circles) ? data.circles : []
  if (spacesList.length > 0 || circlesList.length > 0) {
    return [...spacesList, ...circlesList]
  }

  const listRaw =
    data.items
    ?? data.groups
    ?? data.groupsInCommon
    ?? data.results
  if (Array.isArray(listRaw)) return listRaw
  if (Array.isArray(data)) return data as unknown[]
  return []
}

export function normalizeProfileSpaceList(raw: unknown): ProfileSpaceItem[] {
  return extractSpaceList(raw)
    .map((item) => normalizeProfileSpaceItem(item))
    .filter((s): s is ProfileSpaceItem => s !== null)
}

/** `groups-in-common` often omits counts; `number` on space is not member count. */
export function profileSpaceMemberCountMissing(memberCount: string): boolean {
  return memberCount === '—' || memberCount.trim() === ''
}

export function profileSpaceAsideMetaLine(space: ProfileSpaceItem): string {
  if (profileSpaceMemberCountMissing(space.memberCount)) {
    return space.category
  }
  return `${space.memberCount} • ${space.category}`
}