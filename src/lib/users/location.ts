export type MemberLocationStatus = {
  sharing: boolean
  updatedAt: string | null
}

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return null
}

function pickBoolean(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return undefined
}

export function normalizeMemberLocationStatus(raw: unknown): MemberLocationStatus {
  if (raw === null || raw === undefined) {
    return { sharing: false, updatedAt: null }
  }

  if (typeof raw === 'boolean') {
    return { sharing: raw, updatedAt: null }
  }

  let body: unknown = raw
  if (body && typeof body === 'object' && 'data' in (body as object)) {
    body = (body as { data: unknown }).data
  }

  if (!body || typeof body !== 'object') {
    return { sharing: false, updatedAt: null }
  }

  const item = body as Record<string, unknown>
  const sharing = pickBoolean(
    item.sharing,
    item.isSharing,
    item.enabled,
    item.active,
    item.shareLocation,
  )

  if (sharing === false) {
    return { sharing: false, updatedAt: null }
  }

  const hasLocation =
    sharing === true
    || item.sharedAt != null
    || item.updatedAt != null
    || item.lastUpdatedAt != null

  return {
    sharing: hasLocation,
    updatedAt: pickString(
      item.updatedAt,
      item.sharedAt,
      item.lastUpdatedAt,
    ),
  }
}

export function readBrowserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported in this browser.'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 20_000,
      maximumAge: 60_000,
    })
  })
}

export function geolocationErrorMessage(error: unknown): string {
  if (error instanceof GeolocationPositionError) {
    if (error.code === error.PERMISSION_DENIED) {
      return 'Location permission was denied. Allow it in your browser to share with Sisters Near You.'
    }
    if (error.code === error.POSITION_UNAVAILABLE) {
      return 'Could not determine your location. Try again when you have a signal.'
    }
    if (error.code === error.TIMEOUT) {
      return 'Location request timed out. Try again.'
    }
  }
  if (error instanceof Error && error.message) return error.message
  return 'Could not read your location.'
}