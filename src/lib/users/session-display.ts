import type { AuthUser } from '@/types/auth'

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function sessionMemberDisplay(user: AuthUser | undefined) {
  if (!user) {
    return {
      name: 'Member',
      firstName: 'Member',
      handle: '',
      initials: 'M',
      initial: 'M',
      avatarUrl: undefined as string | undefined,
    }
  }

  const profile = user.profile
  const name =
    profile?.displayName?.trim()
    || `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim()
    || user.email?.split('@')[0]
    || 'Member'

  const slug = profile?.handle?.replace(/^@/, '').trim()
  const handle = slug ? `@${slug}` : (user.email ?? '')

  const firstName =
    profile?.firstName?.trim()
    || name.trim().split(/\s+/)[0]
    || 'Member'
  const initials = initialsFromName(name)
  const initial = initials.slice(0, 1)

  return {
    name,
    firstName,
    handle,
    initials,
    initial,
    avatarUrl: profile?.avatarUrl ?? undefined,
  }
}