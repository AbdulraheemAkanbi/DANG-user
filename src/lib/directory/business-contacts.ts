import type { DirectoryBusiness } from '@/types/directory-business'

export type BusinessContactTile = {
  id: string
  label: string
  value: string
  href: string
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

function ensureUrl(url: string) {
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function instagramUrl(handle: string) {
  const h = handle.replace(/^@/, '').trim()
  if (!h) return ''
  return `https://instagram.com/${h}`
}

export function businessContactTiles(
  business: DirectoryBusiness,
): BusinessContactTile[] {
  const tiles: BusinessContactTile[] = []

  if (business.whatsapp) {
    const digits = digitsOnly(business.whatsapp)
    tiles.push({
      id: 'wa',
      label: 'WhatsApp',
      value: business.whatsapp,
      href: digits ? `https://wa.me/${digits}` : '#',
    })
  }
  if (business.instagram) {
    tiles.push({
      id: 'ig',
      label: 'Instagram',
      value: business.instagram.startsWith('@')
        ? business.instagram
        : `@${business.instagram.replace(/^@/, '')}`,
      href: instagramUrl(business.instagram),
    })
  }
  if (business.websiteUrl) {
    tiles.push({
      id: 'web',
      label: 'Website',
      value: business.websiteUrl.replace(/^https?:\/\//, ''),
      href: ensureUrl(business.websiteUrl),
    })
  }
  if (business.email) {
    tiles.push({
      id: 'email',
      label: 'Email',
      value: business.email,
      href: `mailto:${business.email}`,
    })
  }

  return tiles
}