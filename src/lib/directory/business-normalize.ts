import type {
  DirectoryBusiness,
  DirectoryBusinessInsights,
  DirectoryBusinessUpsertInput,
  DirectoryBusinessVerification,
  DirectoryBusinessesPage,
} from '@/types/directory-business'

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

function pickBool(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return undefined
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrap(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw
  const r = raw as Record<string, unknown>
  if ('data' in r) return unwrap(r.data)
  return raw
}

function unwrapList(raw: unknown): unknown[] {
  const u = unwrap(raw)
  if (Array.isArray(u)) return u
  const r = asRecord(u)
  if (!r) return []
  for (const key of [
    'items',
    'businesses',
    'results',
    'rows',
    'data',
    'content',
  ]) {
    const list = r[key]
    if (Array.isArray(list)) return list
  }
  return []
}

function normalizeVerification(...sources: unknown[]): DirectoryBusinessVerification {
  const value =
    sources
      .map((s) => pickString(s))
      .find(Boolean)
      ?.toUpperCase()
      .replace(/-/g, '_') ?? ''
  if (value.includes('VERIF') && !value.includes('UN')) return 'verified'
  if (value.includes('PEND')) return 'pending'
  if (value.includes('REJECT')) return 'rejected'
  if (value.includes('CHANGE') || value.includes('REQUEST')) {
    return 'changes_requested'
  }
  return 'none'
}

function formatArchivedLabel(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function locationLabel(city: string, country: string) {
  if (city && country) return `${city}, ${country}`
  return city || country || ''
}

function pickLogoUrl(row: Record<string, unknown>) {
  const logo = asRecord(row.logo) ?? asRecord(row.logoImage)
  return pickString(
    row.logoUrl,
    row.logo_url,
    logo?.url,
    logo?.publicUrl,
    row.coverImageUrl,
  )
}

function pickQrUrl(row: Record<string, unknown>) {
  const qr = asRecord(row.qrCode) ?? asRecord(row.qr)
  return pickString(row.qrCodeUrl, row.qrUrl, qr?.url, qr?.imageUrl)
}

function pickServiceTags(row: Record<string, unknown>): string[] {
  const services = row.services ?? row.serviceTags ?? row.tags
  if (!Array.isArray(services)) {
    const industry = pickString(row.industry, row.category)
    return industry ? [industry] : []
  }
  return services
    .map((s) => {
      if (typeof s === 'string') return s.trim()
      const rec = asRecord(s)
      return pickString(rec?.name, rec?.label, rec?.title)
    })
    .filter(Boolean)
    .slice(0, 6)
}

export function normalizeDirectoryBusiness(raw: unknown): DirectoryBusiness | null {
  const row = asRecord(unwrap(raw))
  if (!row) return null

  const owner = asRecord(row.owner) ?? asRecord(row.user) ?? {}
  const id = pickString(row.id, row.businessId, row.uuid)
  const name = pickString(row.name, row.businessName, row.title)
  if (!id || !name) return null

  const archivedAt = pickString(
    row.archivedAt,
    row.archived_at,
    row.deletedAt,
  )
  const status = pickString(row.status, row.lifecycleStatus, row.state)
  const archived =
    pickBool(row.archived, row.isArchived) === true
    || Boolean(archivedAt)
    || status.toUpperCase().includes('ARCHIVE')

  const city = pickString(row.city, row.locationCity)
  const country = pickString(row.country, row.locationCountry)

  return {
    id,
    name,
    tagline: pickString(row.tagline, row.headline),
    description: pickString(row.description, row.about, row.bio),
    ownerRole: pickString(row.ownerRole, row.role, row.jobTitle, owner.role),
    industry: pickString(row.industry, row.category),
    city,
    country,
    locationLabel: locationLabel(city, country),
    websiteUrl: pickString(row.websiteUrl, row.website, row.url),
    instagram: pickString(row.instagram, row.instagramHandle),
    whatsapp: pickString(row.whatsapp, row.whatsApp, row.phoneWhatsapp),
    email: pickString(row.email, row.contactEmail),
    phone: pickString(row.phone, row.contactPhone),
    logoUrl: pickLogoUrl(row),
    showOnProfile: pickBool(row.showOnProfile, row.visibleOnProfile) !== false,
    archived,
    archivedAtLabel: formatArchivedLabel(archivedAt),
    verification: normalizeVerification(
      row.verificationStatus,
      row.verification,
      row.verifyStatus,
      asRecord(row.verification)?.status,
    ),
    serviceTags: pickServiceTags(row),
    ownerId: pickString(row.ownerId, owner.id, row.userId),
    ownerName: pickString(owner.name, owner.displayName, row.ownerName),
    qrCodeUrl: pickQrUrl(row),
  }
}

export function normalizeDirectoryBusinessesPage(
  raw: unknown,
  page: number,
  pageSize: number,
): DirectoryBusinessesPage {
  const body = asRecord(unwrap(raw)) ?? {}
  const list = unwrapList(raw)
  const items = list
    .map(normalizeDirectoryBusiness)
    .filter((b): b is DirectoryBusiness => Boolean(b))

  const total =
    pickNumber(body.total, body.totalCount, body.count) ?? items.length
  const hasMore =
    pickBool(body.hasMore) === true
    || (typeof body.nextPage === 'number' && body.nextPage > page)
    || items.length >= pageSize

  return {
    items,
    total,
    page,
    pageSize,
    hasMore,
  }
}

export function normalizeDirectoryBusinessInsights(
  raw: unknown,
): DirectoryBusinessInsights {
  const body = asRecord(unwrap(raw)) ?? {}
  const totals = asRecord(body.totals) ?? asRecord(body.summary) ?? body
  const last30 = asRecord(body.last30Days) ?? asRecord(body.period) ?? {}

  const cardViews =
    pickNumber(
      totals.views,
      totals.cardViews,
      totals.profileViews,
      body.views,
      body.cardViews,
      last30.views,
      last30.cardViews,
    ) ?? 0
  const saves =
    pickNumber(totals.saves, body.saves, last30.saves) ?? 0
  const qrScans =
    pickNumber(
      totals.qrScans,
      totals.qr_scans,
      body.qrScans,
      last30.qrScans,
    ) ?? 0

  return {
    cardViews,
    saves,
    qrScans,
    periodLabel: pickString(body.periodLabel, body.label) || 'Last 30 days',
  }
}

export function activeProfileBusinesses(
  items: DirectoryBusiness[],
): DirectoryBusiness[] {
  return items.filter((b) => !b.archived && b.showOnProfile)
}

export function archivedBusinesses(
  items: DirectoryBusiness[],
): DirectoryBusiness[] {
  return items.filter((b) => b.archived)
}

export function businessUpsertBody(
  input: DirectoryBusinessUpsertInput,
): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  if (input.name.trim()) body.name = input.name.trim()
  if (input.tagline?.trim()) body.tagline = input.tagline.trim()
  if (input.description?.trim()) body.description = input.description.trim()
  if (input.ownerRole?.trim()) body.ownerRole = input.ownerRole.trim()
  if (input.industry?.trim()) body.industry = input.industry.trim()
  if (input.city?.trim()) body.city = input.city.trim()
  if (input.country?.trim()) body.country = input.country.trim()
  if (input.websiteUrl?.trim()) body.websiteUrl = input.websiteUrl.trim()
  if (input.instagram?.trim()) body.instagram = input.instagram.trim()
  if (input.whatsapp?.trim()) body.whatsapp = input.whatsapp.trim()
  if (input.email?.trim()) body.email = input.email.trim()
  if (input.phone?.trim()) body.phone = input.phone.trim()
  if (input.logoUploadId) body.logoUploadId = input.logoUploadId
  if (input.showOnProfile !== undefined) body.showOnProfile = input.showOnProfile
  if (input.removeLogo) body.removeLogo = true
  return body
}

export function formatInsightCount(n: number): string {
  return new Intl.NumberFormat('en-US').format(n)
}