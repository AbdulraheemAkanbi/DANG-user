import { minorUnitsToNgn } from '@/lib/payments/tiers'
import { perksDropSlug } from '@/lib/perks/slug'
import type { NormalizedPerksDropsPage } from '@/types/perks'
import type {
  NormalizedMemberDiscount,
  NormalizedPerksDrop,
  NormalizedTesterApplication,
  NormalizedTesterQuote,
} from '@/types/perks'
import type {
  LifestyleProduct,
  LifestyleReview,
  PastDrop,
  TesterHistoryItem,
} from '@/lib/lifestyle-data'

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
  return null
}

function minorToMajor(amount: number | null, currency: string | null) {
  if (amount == null) return 0
  const code = currency ?? 'NGN'
  if (code === 'NGN') return minorUnitsToNgn(amount)
  return amount
}

function parseContentEntry(entry: string, index: number) {
  const trimmed = entry.trim()
  const volumeMatch = trimmed.match(/^(.+?)\s+(\d+\s*ml)$/i)
  if (volumeMatch) {
    return {
      id: `c-${index}`,
      name: volumeMatch[1]!.trim(),
      volume: volumeMatch[2]!.trim(),
    }
  }
  return { id: `c-${index}`, name: trimmed, volume: '' }
}

function memberWindowState(
  startsAt: string | null,
  endsAt: string | null,
  nowMs: number,
) {
  if (!endsAt) return { isOpen: false, startsAt, endsAt }
  const end = Date.parse(endsAt)
  if (Number.isNaN(end)) return { isOpen: false, startsAt, endsAt }
  const start = startsAt ? Date.parse(startsAt) : null
  if (start != null && !Number.isNaN(start)) {
    return { isOpen: nowMs >= start && nowMs < end, startsAt, endsAt }
  }
  return { isOpen: nowMs < end, startsAt, endsAt }
}

function savePercent(price: number, compareAt: number) {
  if (!compareAt || compareAt <= price) return 0
  return Math.round(((compareAt - price) / compareAt) * 100)
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const AVATAR_COLORS = ['#E8B4B8', '#A8C5E8', '#C5E8A8', '#E8D4A8', '#D4A8E8']

function quoteColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

function parseEarlyAccessEnd(
  publishAt: string | null,
  earlyAccessHours: number | null,
) {
  if (!publishAt || !earlyAccessHours) return null
  const start = Date.parse(publishAt)
  if (Number.isNaN(start)) return null
  return new Date(start + earlyAccessHours * 3600000).toISOString()
}

function mapApplicationStatus(raw: string): NormalizedTesterApplication['uiStatus'] {
  const upper = raw.toUpperCase()
  if (/REJECT|DECLIN/.test(upper)) return 'rejected'
  if (/SELECT|APPROV|ACCEPT/.test(upper)) return 'selected'
  if (/FEEDBACK.*DUE|DUE|REVIEW.*DUE/.test(upper)) return 'due'
  if (/FEEDBACK.*SENT|SUBMIT|COMPLETE/.test(upper)) return 'sent'
  if (/PEND|REVIEW|APPLIED|RECEIVED/.test(upper)) return 'pending'
  return 'review'
}

function normalizeTesterApplication(
  raw: unknown,
  drop?: { id: string; title: string; slug: string },
): NormalizedTesterApplication | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const id = pickString(item.id, item.applicationId)
  const dropId = pickString(item.dropId, drop?.id)
  const dropTitle = pickString(
    item.dropTitle,
    (item.drop as Record<string, unknown> | undefined)?.title,
    drop?.title,
  )
  if (!id || !dropId) return null
  const slug = drop?.slug ?? perksDropSlug(dropTitle || 'drop', dropId)
  const status = pickString(item.status, item.applicationStatus, 'PENDING')
  const uiStatus = mapApplicationStatus(status)
  const statusLabel =
    pickString(item.statusLabel, item.statusText)
    || (uiStatus === 'due'
      ? 'Feedback due now'
      : uiStatus === 'sent'
        ? 'Feedback sent'
        : uiStatus === 'rejected'
          ? 'Not selected'
          : uiStatus === 'selected'
            ? 'Selected'
            : 'Under review')
  const meta = pickString(item.meta, item.updatedAt, item.createdAt)
  const writeHref =
    uiStatus === 'due'
      ? `/lifestyle/feedback/${slug}?applicationId=${encodeURIComponent(id)}`
      : undefined

  return {
    id,
    dropId,
    dropSlug: slug,
    dropTitle: dropTitle || 'Drop',
    status,
    uiStatus,
    statusLabel,
    meta,
    writeHref,
    testedWeeks: pickNumber(item.testedWeeks, item.weeksTested) ?? undefined,
  }
}

export function normalizeQuote(raw: unknown, index: number): NormalizedTesterQuote | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const quote = pickString(item.quote, item.comments, item.text, item.body)
  if (!quote) return null
  const author = pickString(
    item.author,
    item.authorName,
    item.memberName,
    item.displayName,
    'Tester',
  )
  const id = pickString(item.id, `quote-${index}`)
  const rating = pickNumber(item.rating, item.stars) ?? 5
  return {
    id,
    author,
    initials: initialsFromName(author),
    color: quoteColor(index),
    rating,
    quote,
  }
}

export function normalizePerksDrop(raw: unknown): NormalizedPerksDrop | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const id = pickString(item.id, item.dropId)
  const title = pickString(item.title, item.name)
  if (!id || !title) return null

  const currency = pickString(item.currency, 'NGN') || 'NGN'
  const priceMinor = pickNumber(item.priceMinorUnits, item.priceMinor)
  const compareMinor = pickNumber(
    item.compareAtPriceMinorUnits,
    item.compareAtMinorUnits,
    item.compareAtPriceMinor,
  )
  const price = minorToMajor(priceMinor, currency)
  const compareAt = minorToMajor(compareMinor, currency) || price
  const slug = pickString(item.slug, perksDropSlug(title, id))

  const contentsRaw = item.contents ?? item.items ?? item.whatsInside
  const contents: NormalizedPerksDrop['contents'] = Array.isArray(contentsRaw)
    ? contentsRaw
      .map((entry, i) => {
        if (typeof entry === 'string') {
          return parseContentEntry(entry, i)
        }
        if (entry && typeof entry === 'object') {
          const row = entry as Record<string, unknown>
          return {
            id: pickString(row.id, `c-${i}`),
            name: pickString(row.name, row.title, 'Item'),
            volume: pickString(row.volume, row.size, ''),
          }
        }
        return null
      })
      .filter((row): row is NonNullable<typeof row> => row !== null)
    : []

  const quotesRaw =
    item.testerQuotes
    ?? item.quotes
    ?? item.feedbackHighlights
    ?? item.testersSaid
  const testerQuotes = Array.isArray(quotesRaw)
    ? quotesRaw
      .map((q, i) => normalizeQuote(q, i))
      .filter((q): q is NormalizedTesterQuote => q !== null)
    : []

  const myAppRaw =
    item.myTesterApplication
    ?? item.myApplication
    ?? item.testerApplication
    ?? item.application

  const publishAt = pickString(item.publishAt, item.publishedAt) || null
  const earlyAccessStartsAt =
    pickString(
      item.memberWindowStartsAt,
      item.earlyAccessStartsAt,
      item.memberWindowStartAt,
    ) || null
  let earlyAccessEndsAt =
    pickString(
      item.memberWindowEndsAt,
      item.earlyAccessEndsAt,
      item.memberWindowEndAt,
    ) || null
  if (!earlyAccessEndsAt) {
    const hours =
      pickNumber(item.memberWindowHours, item.earlyAccessHours, item.earlyHours)
      ?? 24
    earlyAccessEndsAt = parseEarlyAccessEnd(publishAt, hours)
  }
  const window = memberWindowState(
    earlyAccessStartsAt,
    earlyAccessEndsAt,
    Date.now(),
  )

  const category = pickString(item.category) || null
  const status = pickString(item.status) || null
  const imageUrl = pickString(item.imageUrl, item.image, item.coverUrl) || null

  return {
    id,
    slug,
    name: title,
    price,
    compareAt,
    savePercent: savePercent(price, compareAt),
    description: pickString(item.description, item.subtitle) || '',
    subtitleMembers: category ? `${category} • Members only.` : 'Members only.',
    subtitleClosed: 'Early window closed.',
    category,
    status,
    imageUrl,
    contents,
    productUrl: pickString(item.productUrl, item.shopUrl) || null,
    publishAt,
    earlyAccessStartsAt: window.startsAt,
    earlyAccessEndsAt: window.endsAt,
    isEarlyAccessOpen: window.isOpen,
    testerQuotes,
    myApplication: normalizeTesterApplication(myAppRaw, { id, title, slug }),
    testedWeeks: pickNumber(item.testedWeeks) ?? undefined,
  }
}

function perksDropsRawList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  const body = payload as Record<string, unknown>
  if (Array.isArray(body.items)) return body.items
  if (Array.isArray(body.drops)) return body.drops
  if (Array.isArray(body.data)) return body.data
  return []
}

export function normalizePerksDropsPage(
  payload: unknown,
  fallbackPage = 1,
  fallbackPageSize = 20,
): NormalizedPerksDropsPage {
  const body =
    payload && typeof payload === 'object'
      ? (payload as Record<string, unknown>)
      : {}

  const items = perksDropsRawList(payload)
    .map((item) => normalizePerksDrop(item))
    .filter((drop): drop is NormalizedPerksDrop => drop !== null)

  const page = pickNumber(body.page) ?? fallbackPage
  const pageSize =
    pickNumber(body.pageSize, body.limit) ?? fallbackPageSize
  const total = pickNumber(body.total) ?? items.length
  const totalPages =
    pickNumber(body.totalPages)
    ?? (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)
  const hasNext =
    pickBool(body.hasNext, body.hasMore)
    ?? page < totalPages
  const hasPrevious = pickBool(body.hasPrevious) ?? page > 1

  return {
    items,
    page,
    pageSize,
    total,
    totalPages,
    hasNext,
    hasPrevious,
  }
}

export function normalizePerksDropList(payload: unknown): NormalizedPerksDrop[] {
  return normalizePerksDropsPage(payload).items
}

export function normalizeMemberDiscount(payload: unknown): NormalizedMemberDiscount {
  if (!payload || typeof payload !== 'object') {
    return {
      active: false,
      percent: null,
      label: 'Member perk',
      description: null,
    }
  }
  const raw = payload as Record<string, unknown>
  const percent =
    pickNumber(
      raw.percent,
      raw.percentOff,
      raw.discountPercent,
      raw.amountPercent,
    )
  const active = Boolean(
    raw.active
    ?? raw.isActive
    ?? raw.enabled
    ?? (percent != null && percent > 0),
  )
  const label =
    pickString(raw.label, raw.title)
    || (percent != null ? `${percent}% off, always on` : 'Member discount')
  const description =
    pickString(raw.description, raw.subtitle, raw.message)
    || (active
      ? 'Your discount is applied automatically at checkout.'
      : null)

  return { active, percent, label, description }
}

export function normalizePurchaseLink(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null
  const raw = payload as Record<string, unknown>
  return pickString(raw.url, raw.purchaseUrl, raw.link, raw.href) || null
}

export function normalizeTesterApplicationList(
  payload: unknown,
): NormalizedTesterApplication[] {
  const list = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object'
      && Array.isArray((payload as { applications?: unknown }).applications)
      ? (payload as { applications: unknown[] }).applications
      : []

  return list
    .map((item) => normalizeTesterApplication(item))
    .filter((app): app is NormalizedTesterApplication => app !== null)
}

export function perksDropToLifestyleProduct(drop: NormalizedPerksDrop): LifestyleProduct {
  return {
    id: drop.id,
    slug: drop.slug,
    name: drop.name,
    price: drop.price,
    compareAt: drop.compareAt,
    savePercent: drop.savePercent,
    description: drop.description,
    subtitleMembers: drop.subtitleMembers,
    subtitleClosed: drop.subtitleClosed,
    imageUrl: drop.imageUrl,
    testedWeeks: drop.testedWeeks,
  }
}

export function perksDropToPastDrop(drop: NormalizedPerksDrop): PastDrop {
  const statusUpper = drop.status?.toUpperCase() ?? ''
  const statusLabel =
    drop.isEarlyAccessOpen
      ? drop.category ?? 'Early access'
      : statusUpper === 'SCHEDULED'
        ? 'Scheduled'
        : statusUpper === 'PUBLIC'
          ? 'Public'
          : 'Past drop'
  return {
    id: drop.id,
    slug: drop.slug,
    name: drop.name,
    statusLabel,
  }
}

export function testerQuoteToReview(quote: NormalizedTesterQuote): LifestyleReview {
  return {
    id: quote.id,
    author: quote.author,
    initials: quote.initials,
    color: quote.color,
    rating: quote.rating,
    quote: quote.quote,
  }
}

export function applicationToHistoryItem(
  app: NormalizedTesterApplication,
): TesterHistoryItem {
  return {
    id: app.id,
    slug: app.dropSlug,
    name: app.dropTitle,
    status: app.uiStatus === 'due' ? 'due' : app.uiStatus === 'sent' ? 'sent' : 'review',
    statusLabel: app.statusLabel,
    meta: app.meta,
    writeHref: app.writeHref,
  }
}

export function skinTypeLabelFromId(skinId: string) {
  const map: Record<string, string> = {
    oily: 'Oily',
    dry: 'Dry',
    combo: 'Combination',
    normal: 'Normal',
    sensitive: 'Sensitive',
    unsure: 'Not sure',
  }
  return map[skinId] ?? skinId
}