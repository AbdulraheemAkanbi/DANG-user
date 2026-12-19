import type { MemberSessionRecord } from '@/types/auth'

export type NormalizedSession = {
  id: string
  title: string
  meta: string
  isCurrent: boolean
}

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }
  return ''
}

function formatSessionMeta(raw: Record<string, unknown>) {
  const location = pickString(
    raw.location,
    raw.city && raw.country ? `${raw.city}, ${raw.country}` : '',
    raw.country,
    raw.city,
  )
  const lastActive = pickString(
    raw.lastActiveLabel,
    raw.lastActiveAt,
    raw.lastSeenAt,
    raw.updatedAt,
    raw.createdAt,
  )
  if (location && lastActive) return `${location} · ${lastActive}`
  return location || lastActive || 'Active session'
}

export function normalizeSessionList(payload: unknown): NormalizedSession[] {
  const list = Array.isArray(payload)
    ? payload
    : payload
      && typeof payload === 'object'
      && Array.isArray((payload as { sessions?: unknown }).sessions)
      ? (payload as { sessions: unknown[] }).sessions
      : []

  return list
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const raw = item as MemberSessionRecord & Record<string, unknown>
      const id = pickString(raw.id, raw.sessionId)
      if (!id) return null

      const device = pickString(
        raw.deviceName,
        raw.device,
        raw.deviceLabel,
        raw.clientName,
      )
      const browser = pickString(raw.browser, raw.browserName, raw.appName)
      const platform = pickString(raw.platform, raw.os, raw.operatingSystem)
      const titleParts = [device, browser, platform].filter(Boolean)
      const title = titleParts.length > 0
        ? titleParts.slice(0, 2).join(' · ')
        : pickString(raw.label, raw.name) || 'Signed-in device'

      const isCurrent = Boolean(
        raw.isCurrent
        ?? raw.current
        ?? raw.isCurrentSession
        ?? raw.thisDevice,
      )

      return {
        id,
        title,
        meta: formatSessionMeta(raw),
        isCurrent,
      }
    })
    .filter((session): session is NormalizedSession => session !== null)
}