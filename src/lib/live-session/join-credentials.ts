import { normalizeCallCredentials } from '@/lib/chat/normalize'
import type { LiveParticipantRole } from '@/lib/live-session/types'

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
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

export type LiveJoinCredentials = {
  roomUrl: string
  token: string
  isHost: boolean
  role?: LiveParticipantRole
  userId?: string
}

function pickBool(...values: unknown[]): boolean {
  for (const v of values) {
    if (typeof v === 'boolean') return v
  }
  return false
}

function parseLiveRole(raw: string | undefined): LiveParticipantRole | undefined {
  const v = raw?.toLowerCase()
  if (v === 'host' || v === 'speaker' || v === 'listener') return v
  return undefined
}

export function normalizeLiveJoinCredentials(
  raw: unknown,
): LiveJoinCredentials | null {
  const creds = normalizeCallCredentials(raw)
  if (!creds.roomUrl) return null

  const row = unwrap(raw) ?? asRecord(raw) ?? {}
  const isHost = pickBool(row.isHost, row.is_host)
  const role =
    parseLiveRole(pickString(row.role, row.participantRole, row.liveRole))
    ?? (isHost ? 'host' : undefined)

  const userId = pickString(row.userId, row.user_id, row.memberId)

  return {
    roomUrl: creds.roomUrl,
    token: creds.token,
    isHost,
    role,
    userId: userId || undefined,
  }
}