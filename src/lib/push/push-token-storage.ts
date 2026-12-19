const REGISTERED_KEY = 'dang_registered_push_token'

export function getRegisteredPushToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(REGISTERED_KEY)
  } catch {
    return null
  }
}

export function setRegisteredPushToken(token: string) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(REGISTERED_KEY, token)
  } catch {
    // ignore
  }
}

export function clearRegisteredPushToken() {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(REGISTERED_KEY)
  } catch {
    // ignore
  }
}