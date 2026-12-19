import { INITIAL_AUTH_DATA, type AuthData } from '@/components/auth/types'
import type { AuthUser } from '@/types/auth'

export function authDataFromUser(user: AuthUser): AuthData {
  const profile = user.profile
  const interests = Array.isArray(profile?.interests)
    ? profile.interests.filter((i): i is string => typeof i === 'string' && i.trim().length > 0)
    : []

  return {
    ...INITIAL_AUTH_DATA,
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    email: user.email ?? '',
    phone: user.phone?.replace(/^\+\d{1,3}/, '') ?? '',
    handle: profile?.handle?.replace(/^@/, '') ?? '',
    interests,
    runsBusiness: profile?.runsBusiness ?? null,
    signupMethod: user.phone && !user.email ? 'phone' : 'email',
  }
}