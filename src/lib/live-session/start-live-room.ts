function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function pickString(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

/** Meeting / event id returned from `POST /spaces/{id}/live-rooms`. */
export function normalizeStartLiveRoomResponse(raw: unknown): string | null {
  const root = asRecord(raw)
  if (!root) return null
  const data = asRecord(root.data) ?? root
  const meeting = asRecord(data.meeting) ?? asRecord(data.event)
  const id = pickString(
    data.eventId,
    data.id,
    data.meetingId,
    meeting?.id,
    meeting?.eventId,
    root.eventId,
    root.id,
  )
  return id || null
}