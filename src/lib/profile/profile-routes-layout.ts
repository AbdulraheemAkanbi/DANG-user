const PROFILE_SELF_SEGMENTS = new Set([
  'edit',
  'people',
  'spaces-in-common',
  'business-card',
])

/** Logged-in hub routes under `/profile` (no `@handle`). */
export function isProfileSelfHubPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, '') || '/'
  if (normalized === '/profile') return true
  const parts = normalized.split('/').filter(Boolean)
  if (parts[0] !== 'profile' || parts.length < 2) return false
  return PROFILE_SELF_SEGMENTS.has(parts[1]!)
}

/** Another member’s profile (`/profile/[handle]`). */
export function isProfileOtherMemberPath(pathname: string): boolean {
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] !== 'profile' || parts.length < 2) return false
  const segment = parts[1]!
  if (PROFILE_SELF_SEGMENTS.has(segment)) return false
  return true
}