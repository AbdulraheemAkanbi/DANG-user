const isProd = process.env.NODE_ENV === 'production'

/** Client-readable session cookies (SPA). Prefer httpOnly via BFF when backend supports Set-Cookie. */
export const AUTH_COOKIE_OPTIONS = {
  path: '/',
  sameSite: 'lax' as const,
  secure: isProd,
}

export const AUTH_ACCESS_COOKIE = 'dang-token'
export const AUTH_REFRESH_COOKIE = 'dang-refresh'