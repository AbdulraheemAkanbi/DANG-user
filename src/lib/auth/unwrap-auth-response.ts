import type { AuthResponse } from '@/types/auth'

export function unwrapAuthResponse(raw: unknown): AuthResponse {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid auth response')
  }
  const obj = raw as Record<string, unknown>
  if (typeof obj.accessToken === 'string' && typeof obj.refreshToken === 'string') {
    return raw as AuthResponse
  }
  if (obj.data && typeof obj.data === 'object') {
    return unwrapAuthResponse(obj.data)
  }
  throw new Error('Invalid auth response')
}