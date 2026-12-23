const PROFILE_SELF_SEGMENTS = new Set([
  'edit',
  'people',
  'spaces-in-common',
  'business-card',
])

/** Sub-routes under `/profile/business-card/*` (still your hub, not `@handle`). */
const PROFILE_BUSINESS_CARD_SELF_SUFFIXES = new Set([
  'new',
  'edit',
  'archives',
])

/** Logged-in hub routes under `/profile` (no `@handle`). */
export function isProfileSelfHubPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, '') || '/'
  if (normalized === '/profile') return true
  const parts = normalized.split('/').filter(Boolean)
  if (parts[0] !== 'profile' || parts.length < 2) return false
  if (PROFILE_SELF_SEGMENTS.has(parts[1]!)) return true
  if (
    parts[1] === 'business-card'
    && parts[2]
    && PROFILE_BUSINESS_CARD_SELF_SUFFIXES.has(parts[2])
  ) {
    return true
  }
  return false
}

/** Another member’s profile (`/profile/[handle]`). */
export function isProfileOtherMemberPath(pathname: string): boolean {
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] !== 'profile' || parts.length < 2) return false
  const segment = parts[1]!
  if (PROFILE_SELF_SEGMENTS.has(segment)) return false
  return true
}