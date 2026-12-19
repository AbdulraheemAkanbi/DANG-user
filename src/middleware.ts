import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { AUTH_ACCESS_COOKIE } from '@/lib/auth/cookies'

const PUBLIC_PATHS = new Set([
  '/',
  '/signin',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-account',
  '/onboarding',
])

const PROTECTED_PREFIXES = [
  '/home',
  '/settings',
  '/profile',
  '/events',
  '/chat',
  '/circles',
  '/challenges',
  '/journey',
  '/help',
  '/history',
  '/learning',
  '/lifestyle',
  '/notifications',
  '/posts',
  '/spaces',
  '/community',
  '/sisters-near-you',
  '/directory',
]

function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (!isProtectedPath(pathname) || PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next()
  }

  const token = request.cookies.get(AUTH_ACCESS_COOKIE)?.value
  if (token) {
    return NextResponse.next()
  }

  const signInUrl = request.nextUrl.clone()
  signInUrl.pathname = '/signin'
  signInUrl.searchParams.set('next', pathname)
  return NextResponse.redirect(signInUrl)
}

export const config = {
  matcher: [
    '/home/:path*',
    '/settings/:path*',
    '/profile/:path*',
    '/events/:path*',
    '/chat/:path*',
    '/circles/:path*',
    '/challenges/:path*',
    '/help/:path*',
    '/history/:path*',
    '/learning/:path*',
    '/lifestyle/:path*',
    '/notifications/:path*',
    '/posts/:path*',
    '/spaces/:path*',
    '/sisters-near-you/:path*',
    '/directory/:path*',
  ],
}