export type NearbyListMeta = {
  basis?: string | null
  city?: string | null
  radiusKm?: number | null
  total?: number | null
}

export function formatNearbyCountSubtitle(
  meta: NearbyListMeta,
  fallbackCount?: number,
): string {
  const basis = meta.basis ?? null
  const radiusKm = meta.radiusKm ?? 20
  const resolvedTotal =
    meta.total != null ? meta.total : fallbackCount != null ? fallbackCount : null
  const isEmpty = resolvedTotal === 0

  if (isEmpty) {
    if (basis === 'distance' && meta.city) {
      return `No members within ${radiusKm}km of ${meta.city}`
    }
    if (basis === 'distance') {
      return `No members within ${radiusKm}km`
    }
    if (meta.city) {
      return `No members in ${meta.city}`
    }
    return 'No members near you right now.'
  }

  const total = resolvedTotal
  const count =
    total != null
      ? `${total} member${total === 1 ? '' : 's'}`
      : fallbackCount != null
        ? `${fallbackCount} member${fallbackCount === 1 ? '' : 's'}`
        : 'Members'

  if (basis === 'distance') {
    return `${count} within ${radiusKm} km`
  }
  if (basis === 'city' && meta.city) {
    return `${count} in ${meta.city}`
  }
  if (basis === 'none') {
    return 'No members to show right now.'
  }
  if (meta.city) {
    return `${count} in ${meta.city}`
  }
  return `${count} near you`
}