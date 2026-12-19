import type { ProfileInterest } from '@/types/auth'

export function normalizeProfileInterestsList(raw: unknown): ProfileInterest[] {
  let list: unknown[] = []
  if (Array.isArray(raw)) {
    list = raw
  } else if (raw && typeof raw === 'object') {
    const root = raw as Record<string, unknown>
    const data = root.data
    if (Array.isArray(data)) list = data
    else if (data && typeof data === 'object') {
      const inner = data as Record<string, unknown>
      const items = inner.items ?? inner.interests
      if (Array.isArray(items)) list = items
    } else {
      const items = root.items ?? root.interests
      if (Array.isArray(items)) list = items
    }
  }

  const seen = new Set<string>()
  const result: ProfileInterest[] = []
  for (const item of list) {
    if (typeof item !== 'string') continue
    const label = item.trim()
    if (!label || seen.has(label)) continue
    seen.add(label)
    result.push(label)
  }
  return result
}