/** e.g. January 2025 */
export function formatMemberJoinedMonthYear(createdAt: string | null): string {
  if (!createdAt) return 'Member'
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return 'Member'
  return date.toLocaleString('en-GB', { month: 'long', year: 'numeric' })
}

/** Header meta: includes "Joined" prefix */
export function formatProfileJoinedLabel(createdAt: string | null): string {
  const inner = formatMemberJoinedMonthYear(createdAt)
  if (inner === 'Member') return inner
  return `Joined ${inner}`
}

/** About tab value (no prefix) */
export function profileJoinedDetail(joinedField: string): string {
  return joinedField.replace(/^Joined\s+/i, '').trim() || joinedField
}