import type {
  ChatCallCredentials,
  ChatCallLogItem,
  ChatCallsPage,
  ChatTokenResponse,
  StartDmResponse,
  StarredChatItem,
} from '@/lib/chat/api-types'

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v)
}

function pickString(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

function pickNumber(...values: unknown[]): number | undefined {
  for (const v of values) {
    if (typeof v === 'number' && !Number.isNaN(v)) return v
    if (typeof v === 'string' && v.trim()) {
      const n = Number(v)
      if (!Number.isNaN(n)) return n
    }
  }
  return undefined
}

function pickBool(...values: unknown[]): boolean {
  for (const v of values) {
    if (typeof v === 'boolean') return v
  }
  return false
}

function unwrapData(raw: unknown): unknown {
  if (isRecord(raw) && 'data' in raw) return raw.data
  return raw
}

export function normalizeChatTokenResponse(raw: unknown): ChatTokenResponse {
  const row = isRecord(unwrapData(raw)) ? unwrapData(raw) : {}
  const r = isRecord(row) ? row : {}
  return {
    token: pickString(r.token),
    apiKey: pickString(r.apiKey, r.api_key),
    userId: pickString(r.userId, r.user_id),
    readReceipts: pickBool(r.readReceipts, r.read_receipts) || true,
    showOnlineStatus:
      pickBool(r.showOnlineStatus, r.show_online_status) || true,
  }
}

export function normalizeStartDmResponse(raw: unknown): StartDmResponse {
  const row = isRecord(unwrapData(raw)) ? unwrapData(raw) : {}
  const r = isRecord(row) ? row : {}
  return {
    channelId: pickString(
      r.channelId,
      r.channel_id,
      r.id,
      isRecord(r.channel) ? pickString(r.channel.id) : '',
    ),
    type:
      pickString(r.type, r.channelType, r.channel_type)
      || (isRecord(r.channel) ? pickString(r.channel.type) : '')
      || 'messaging',
  }
}

export function normalizeCreateGroupResponse(
  raw: unknown,
): StartDmResponse {
  return normalizeStartDmResponse(raw)
}

export function normalizeCallCredentials(raw: unknown): ChatCallCredentials {
  const row = isRecord(unwrapData(raw)) ? unwrapData(raw) : {}
  const r = isRecord(row) ? row : {}
  return {
    roomUrl: pickString(r.roomUrl, r.room_url, r.url),
    token: pickString(r.token),
    callId: pickString(r.callId, r.call_id) || undefined,
    roomName: pickString(r.roomName, r.room_name) || undefined,
  }
}

function normalizeCallItem(row: Record<string, unknown>): ChatCallLogItem {
  const other = isRecord(row.otherUser)
    ? row.otherUser
    : isRecord(row.other)
      ? row.other
      : isRecord(row.peer)
        ? row.peer
        : null

  return {
    id: pickString(row.id, row.callId),
    channelId: pickString(row.channelId, row.channel_id),
    channelType: pickString(row.channelType, row.type) || undefined,
    direction: pickString(row.direction, row.callDirection) || undefined,
    kind: pickString(row.kind, row.mediaType, row.type) || undefined,
    startedAt: pickString(row.startedAt, row.started_at, row.createdAt),
    endedAt: pickString(row.endedAt, row.ended_at) || undefined,
    durationSeconds: pickNumber(row.durationSeconds, row.duration_seconds, row.duration),
    starterId: pickString(row.starterId, row.startedById, row.callerId) || undefined,
    otherUser: other
      ? {
          id: pickString(other.id, other.userId) || undefined,
          name: pickString(other.name, other.displayName) || undefined,
          avatarUrl:
            pickString(other.avatarUrl, other.image) || null,
        }
      : undefined,
  }
}

export function normalizeChatCallsPage(raw: unknown): ChatCallsPage {
  const envelope = isRecord(raw) ? raw : {}
  const row = isRecord(unwrapData(raw)) ? unwrapData(raw) : envelope
  const r = isRecord(row) ? row : {}
  const itemsRaw = Array.isArray(r.items) ? r.items : []
  return {
    items: itemsRaw
      .filter(isRecord)
      .map((item) => normalizeCallItem(item)),
    nextCursor: pickString(r.nextCursor, r.next_cursor) || null,
    hasNext: pickBool(r.hasNext, r.has_next),
    hasPrevious: pickBool(r.hasPrevious, r.has_previous),
  }
}

export function normalizeStarredChats(raw: unknown): StarredChatItem[] {
  const row = isRecord(unwrapData(raw)) ? unwrapData(raw) : {}
  const r = isRecord(row) ? row : {}
  const items = Array.isArray(r.items) ? r.items : []
  return items.filter(isRecord).map((item) => ({
    channelId: pickString(item.channelId, item.channel_id),
    type: pickString(item.type, item.channelType) || undefined,
    starredAt: pickString(item.starredAt, item.starred_at) || undefined,
  }))
}