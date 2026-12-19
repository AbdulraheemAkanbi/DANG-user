import type {
  NotificationItem,
  NotificationKind,
  NotificationSection,
  NotificationTabId,
} from '@/lib/notifications-data'

export type NotificationsPage = {
  items: NotificationItem[]
  nextCursor: string | null
}

const SOCIAL_TYPES = new Set([
  'LIKE',
  'FOLLOW',
  'MENTION',
  'REPLY',
  'REPOST',
])

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

/** Unread when `readAt` is null or `isRead` / `read` is false. */
function resolveNotificationUnread(row: Record<string, unknown>): boolean {
  if (row.readAt === null) return true

  const readAt = pickString(row.readAt)
  if (readAt) return false

  const readFlag = row.read ?? row.isRead
  if (typeof readFlag === 'boolean') return !readFlag

  if (typeof row.unread === 'boolean') return row.unread
  if (typeof row.isUnread === 'boolean') return row.isUnread

  return false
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

function sectionForDate(iso: string): NotificationSection {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'yesterday'
  const now = new Date()
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime()
  const startOfYesterday = startOfToday - 86_400_000
  const t = d.getTime()
  if (t >= startOfToday) return 'today'
  if (t >= startOfYesterday) return 'yesterday'
  return 'yesterday'
}

function mapApiTypeToKind(apiType: string): NotificationKind {
  const t = apiType.toUpperCase()
  if (t === 'REPLY') return 'reply'
  if (t === 'REPOST') return 'repost'
  if (t === 'FOLLOW' || t === 'LIKE') return 'follow'
  if (t === 'MENTION') return 'mention'
  if (t === 'EVENT_REMINDER' || t === 'EVENT') return 'live'
  if (t === 'MODERATION') return 'moderation'
  if (t === 'REWARD') return 'streak'
  if (
    t === 'ANNOUNCEMENT'
    || t === 'SYSTEM'
    || t === 'PERK'
    || t === 'LEARNING'
    || t === 'DIRECTORY'
  ) {
    return 'promo'
  }
  return 'promo'
}

function tabsForItem(apiType: string): NotificationTabId[] {
  const t = apiType.toUpperCase()
  const tabs: NotificationTabId[] = ['all']
  if (t === 'MENTION') tabs.push('mentions')
  if (!SOCIAL_TYPES.has(t)) tabs.push('updates')
  return tabs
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

export function filterNotificationItemsByTab(
  items: NotificationItem[],
  tab: NotificationTabId,
): NotificationItem[] {
  if (tab === 'all') {
    return items.filter((n) => n.tabs.includes('all'))
  }
  return items.filter((n) => n.tabs.includes(tab))
}

export function normalizeNotificationItem(raw: unknown): NotificationItem | null {
  const row = asRecord(raw)
  if (!row) return null

  const id = pickString(row.id)
  if (!id) return null

  const apiType = pickString(row.type, row.category).toUpperCase() || 'SYSTEM'
  const kind = mapApiTypeToKind(apiType)
  const createdAt = pickString(
    row.createdAt,
    row.sentAt,
    row.occurredAt,
    row.timestamp,
  )
  const section = sectionForDate(createdAt || new Date().toISOString())
  const isUnread = resolveNotificationUnread(row)

  const actorSrc =
    asRecord(row.actor)
    ?? asRecord(row.fromUser)
    ?? asRecord(row.user)
    ?? asRecord(row.triggeredBy)

  const actorName = pickString(
    actorSrc?.displayName,
    actorSrc?.name,
    actorSrc?.fullName,
    row.actorName,
  )
  const actorId = pickString(actorSrc?.id, actorSrc?.userId, row.actorId)
  const actorHandle = pickString(
    actorSrc?.handle,
    actorSrc?.username,
    row.actorHandle,
  )

  const headline =
    pickString(row.title, row.headline, row.subject)
    || pickString(row.message)
  const preview = pickString(
    row.body,
    row.preview,
    row.subtitle,
    row.description,
    row.message,
  )

  const item: NotificationItem = {
    id,
    kind,
    section,
    timeAgo: createdAt ? formatTimeAgo(createdAt) : '',
    tabs: tabsForItem(apiType),
    unread: isUnread,
    headline: headline || undefined,
    preview: preview && preview !== headline ? preview : undefined,
    apiType,
  }

  if (actorName && actorId) {
    const handle = actorHandle.startsWith('@') ? actorHandle : actorHandle ? `@${actorHandle}` : '@member'
    item.actor = {
      id: actorId,
      name: actorName,
      handle,
      initials: initialsFromName(actorName),
      color: hashColor(actorId),
    }
  }

  if (kind === 'promo' && headline) {
    item.promoTitle = headline
    const imageUrl = pickString(row.imageUrl, row.coverUrl)
    if (imageUrl) {
      item.promoImageUrl = imageUrl
    } else {
      item.promoImageClass =
        'bg-gradient-to-br from-primary-100 via-primary-300 to-primary-600'
    }
  }

  if (kind === 'follow' && apiType === 'FOLLOW') {
    item.showFollowBack = true
  }

  return item
}

export function normalizeNotificationsPage(raw: unknown): NotificationsPage {
  const root = asRecord(raw)
  if (!root) {
    return { items: [], nextCursor: null }
  }

  const list = Array.isArray(raw)
    ? raw
  : Array.isArray(root.items)
      ? root.items
  : Array.isArray(root.data)
    ? root.data
    : []

  const items = list
    .map(normalizeNotificationItem)
    .filter((row): row is NotificationItem => row !== null)

  const nextCursor =
    pickString(root.nextCursor, root.cursor, root.next) || null

  return { items, nextCursor }
}

export function notificationTypeQueryForTab(
  tab: NotificationTabId,
): string | undefined {
  if (tab === 'mentions') return 'MENTION'
  return undefined
}

export function clientFilterUpdatesTab(items: NotificationItem[]): NotificationItem[] {
  return items.filter((item) => item.tabs.includes('updates'))
}

export function groupNotificationsBySection(
  items: NotificationItem[],
): { section: NotificationSection; items: NotificationItem[] }[] {
  const order: NotificationSection[] = ['today', 'yesterday']
  return order
    .map((section) => ({
      section,
      items: items.filter((n) => n.section === section),
    }))
    .filter((g) => g.items.length > 0)
}