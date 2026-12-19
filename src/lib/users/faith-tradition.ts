/** Human label for API enum e.g. MUSLIM → Muslim */
export function formatFaithTraditionLabel(value: string): string {
  const v = value.trim().toUpperCase()
  if (v === 'MUSLIM') return 'Muslim'
  if (v === 'CHRISTIAN') return 'Christian'
  if (v === 'OTHER') return 'Other'
  if (!v) return '—'
  return value
    .split(/[\s_]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}