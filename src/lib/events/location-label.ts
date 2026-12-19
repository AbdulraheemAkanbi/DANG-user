import type { DangEvent } from '@/lib/events-data'

export function eventIsVirtual(
  event: Pick<DangEvent, 'format' | 'locationType'>,
): boolean {
  return (
    event.format === 'virtual'
    || event.locationType?.toUpperCase() === 'VIRTUAL'
  )
}

/** Primary location line (map pin, venue block, reserve summary). */
export function eventLocationLabel(
  event: Pick<DangEvent, 'format' | 'location' | 'city' | 'locationType'>,
): string {
  if (eventIsVirtual(event)) return 'Online'
  const loc = event.location?.trim()
  if (loc && loc !== '—' && loc !== '--') return loc
  const city = event.city?.trim()
  if (city && city !== '—' && city !== '--' && city !== 'Virtual') return city
  return '—'
}

/** Secondary line under location (e.g. city + country). */
export function eventLocationSubline(
  event: Pick<DangEvent, 'format' | 'city' | 'location' | 'locationType'>,
): string | undefined {
  if (eventIsVirtual(event)) return 'Virtual event'
  const city = event.city?.trim()
  if (!city || city === '—' || city === 'Virtual') return undefined
  return `${city}, Nigeria`
}

/** Short map-pin text on cards and list rows. */
export function eventMapPinLabel(
  event: Pick<DangEvent, 'format' | 'city' | 'location' | 'locationType'>,
): string {
  if (eventIsVirtual(event)) return 'Online'
  if (event.city === 'Virtual' || event.city === 'Online') return 'Online'
  const city = event.city?.trim()
  if (city && city !== '—') return `${city}, Nigeria`
  return eventLocationLabel(event)
}