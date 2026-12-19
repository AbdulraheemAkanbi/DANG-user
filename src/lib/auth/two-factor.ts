export type TwoFactorMethod = 'APP' | 'SMS'

export type TwoFactorStatus = {
  enabled: boolean
  method: TwoFactorMethod | null
  backupCodesRemaining: number | null
}

export type TwoFactorSetupResult = {
  method: TwoFactorMethod
  secret: string | null
  otpauthUri: string | null
  message: string | null
}

export type TwoFactorEnableResult = {
  backupCodes: string[]
}

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickNumber(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function parseMethod(value: unknown): TwoFactorMethod | null {
  if (value === 'APP' || value === 'SMS') return value
  return null
}

export function normalizeTwoFactorStatus(payload: unknown): TwoFactorStatus {
  if (!payload || typeof payload !== 'object') {
    return { enabled: false, method: null, backupCodesRemaining: null }
  }
  const raw = payload as Record<string, unknown>
  const enabled = Boolean(
    raw.enabled
    ?? raw.isEnabled
    ?? raw.twoFactorEnabled
    ?? raw.active,
  )
  const method = parseMethod(raw.method ?? raw.twoFactorMethod ?? raw.type)
  const backupCodesRemaining = pickNumber(
    raw.backupCodesRemaining,
    raw.backupCodesLeft,
    raw.remainingBackupCodes,
  )
  return { enabled, method, backupCodesRemaining }
}

export function normalizeTwoFactorSetup(
  payload: unknown,
  method: TwoFactorMethod,
): TwoFactorSetupResult {
  if (!payload || typeof payload !== 'object') {
    return { method, secret: null, otpauthUri: null, message: null }
  }
  const raw = payload as Record<string, unknown>
  return {
    method,
    secret: pickString(raw.secret, raw.manualEntryKey, raw.base32Secret) || null,
    otpauthUri: pickString(
      raw.otpauthUrl,
      raw.otpauthUri,
      raw.provisioningUri,
      raw.uri,
    ) || null,
    message: pickString(raw.message, raw.hint) || null,
  }
}

export function normalizeBackupCodes(payload: unknown): string[] {
  if (Array.isArray(payload)) {
    return payload.filter((code): code is string => typeof code === 'string')
  }
  if (!payload || typeof payload !== 'object') return []
  const raw = payload as Record<string, unknown>
  const list = raw.backupCodes ?? raw.codes ?? raw.recoveryCodes
  if (Array.isArray(list)) {
    return list.filter((code): code is string => typeof code === 'string')
  }
  return []
}

export function parseLoginTwoFactorChallenge(error: unknown) {
  const err = error as {
    response?: {
      status?: number
      data?: Record<string, unknown>
    }
  }
  const data = err.response?.data
  if (!data || typeof data !== 'object') return null

  const code = pickString(data.code, data.errorCode)
  const challengeToken = pickString(data.challengeToken, data.challenge)
  if (
    challengeToken
    && (code === 'TWO_FACTOR_REQUIRED'
      || /two[- ]?factor/i.test(pickString(data.message)))
  ) {
    return { challengeToken }
  }
  return null
}