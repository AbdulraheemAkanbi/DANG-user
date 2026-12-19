import type { OnboardingResumeStep } from '@/lib/auth/post-auth'

export type NormalizedOnboardingStatus = {
  serverStep: string | null
  completed: boolean
  uiStep: OnboardingResumeStep | 'welcome' | null
}

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickBoolean(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return undefined
}

export function mapServerStepToUi(
  serverStep: string | null | undefined,
): OnboardingResumeStep | 'welcome' | null {
  const step = serverStep?.toUpperCase() ?? ''
  if (!step || step === 'COMPLETE' || step === 'DONE') return null
  if (step === 'WELCOME' || step === 'PLAN') return 'welcome'
  if (step === 'HANDLE' || step === 'NAME') return 'handle'
  if (step === 'WORLD' || step === 'INDUSTRY' || step === 'INTERESTS') {
    return 'world'
  }
  if (step === 'BUSINESS') return 'business'
  return null
}

export function normalizeOnboardingStatus(raw: unknown): NormalizedOnboardingStatus {
  if (!raw || typeof raw !== 'object') {
    return { serverStep: null, completed: false, uiStep: null }
  }
  const root = raw as Record<string, unknown>
  const data =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root

  const serverStep = pickString(
    data.step,
    data.onboardingStep,
    data.currentStep,
    root.step,
    root.onboardingStep,
  )
  const completed =
    pickBoolean(data.completed, data.isComplete, data.done)
    ?? Boolean(
      pickString(
        data.onboardingCompletedAt,
        data.completedAt,
      ),
    )
    ?? (serverStep.toUpperCase() === 'COMPLETE' || serverStep.toUpperCase() === 'DONE')

  const uiStep = completed ? null : mapServerStepToUi(serverStep)

  return {
    serverStep: serverStep || null,
    completed,
    uiStep,
  }
}