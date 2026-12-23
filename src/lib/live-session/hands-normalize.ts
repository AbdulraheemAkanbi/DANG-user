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

export type LiveRaisedHand = {
  userId: string
  name?: string
}

export function normalizeRaisedHands(raw: unknown): LiveRaisedHand[] {
  const root = asRecord(raw)
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(root?.items)
      ? root!.items
      : Array.isArray(root?.hands)
        ? root!.hands
        : []

  return list
    .map((item): LiveRaisedHand | null => {
      const row = asRecord(item)
      if (!row) return null
      const userId = pickString(row.userId, row.user_id, row.id)
      if (!userId) return null
      const name = pickString(row.name, row.userName, row.displayName) || undefined
      return { userId, name }
    })
    .filter((x): x is LiveRaisedHand => x !== null)
}