import type { AuthUser } from '@/types/auth'

export type OnboardingResumeStep = 'handle' | 'world' | 'business'

export type PostAuthRoute =
  | { kind: 'home' }
  | { kind: 'verify-account' }
  | { kind: 'onboarding'; step: OnboardingResumeStep }

const ONBOARDING_STEP_MAP: Record<string, OnboardingResumeStep> = {
  HANDLE: 'handle',
  WORLD: 'world',
  BUSINESS: 'business',
}

export function userNeedsEmailVerification(user: AuthUser) {
  return Boolean(user.email) && user.isEmailVerified === false
}

export function userNeedsPhoneVerification(user: AuthUser) {
  return Boolean(user.phone) && user.isPhoneVerified === false
}

export function userNeedsVerification(user: AuthUser) {
  return userNeedsEmailVerification(user) || userNeedsPhoneVerification(user)
}

export function userNeedsOnboarding(user: AuthUser) {
  if (user.profile?.onboardingCompletedAt) return false
  const step = user.profile?.onboardingStep?.toUpperCase()
  if (step === 'COMPLETE' || step === 'DONE' || step === 'WELCOME') {
    return false
  }
  if (step && step in ONBOARDING_STEP_MAP) return true
  const handle = user.profile?.handle?.trim()
  return !handle || handle.length < 3
}

export function onboardingResumeStep(user: AuthUser): OnboardingResumeStep {
  const step = user.profile?.onboardingStep?.toUpperCase()
  if (step && ONBOARDING_STEP_MAP[step]) {
    return ONBOARDING_STEP_MAP[step]
  }
  const handle = user.profile?.handle?.trim()
  if (!handle || handle.length < 3) return 'handle'
  return 'world'
}

export function resolvePostAuthRoute(user: AuthUser): PostAuthRoute {
  if (userNeedsVerification(user)) {
    return { kind: 'verify-account' }
  }
  if (userNeedsOnboarding(user)) {
    return { kind: 'onboarding', step: onboardingResumeStep(user) }
  }
  return { kind: 'home' }
}