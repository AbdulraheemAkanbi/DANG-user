/** Compact label e.g. `1 member`, `10 members`, `1.5k members`, `1.1m members`. */
export function formatMemberCountLabel(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '—'
  if (count === 0) return 'No members yet'
  if (count === 1) return '1 member'

  const suffix = ' members'

  if (count < 1000) {
    return `${count}${suffix}`
  }

  if (count < 1_000_000) {
    const k = count / 1000
    const rounded = k >= 100 ? Math.round(k) : Math.round(k * 10) / 10
    const text = rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '')
    return `${text}k${suffix}`
  }

  const m = count / 1_000_000
  const rounded = m >= 100 ? Math.round(m) : Math.round(m * 10) / 10
  const text = rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '')
  return `${text}m${suffix}`
}