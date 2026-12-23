import { formatNgn } from '@/lib/auth/membership-plans'
import { minorUnitsToNgn } from '@/lib/payments/tiers'
import type {
  AgendaItem,
  DangEvent,
  EventCategory,
  EventDetailTab,
  EventFaq,
  EventFormat,
  EventSpeaker,
  MyEventRegistration,
} from '@/lib/events-data'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrap(raw: unknown): Record<string, unknown> | null {
  const root = asRecord(raw)
  if (!root) return null
  const nested = asRecord(root.data)
  return nested ?? root
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  const root = asRecord(raw)
  if (!root) return []
  for (const key of ['data', 'items', 'events', 'results']) {
    const v = root[key]
    if (Array.isArray(v)) return v
    const nested = asRecord(v)
    if (nested) {
      for (const k of ['items', 'events', 'results']) {
        if (Array.isArray(nested[k])) return nested[k] as unknown[]
      }
    }
  }
  return []
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickNumber(...values: unknown[]): number {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value)
      if (Number.isFinite(n)) return n
    }
  }
  return 0
}

function pickBool(...values: unknown[]): boolean {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return false
}

function pickFiniteNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value)
      if (Number.isFinite(n)) return n
    }
  }
  return null
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function calendarList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  return unwrapList(raw)
}

function formatEventDateTime(
  startsAt: string,
  endsAt: string,
  durationMinutes?: number,
): {
  date: string
  time: string
  endTime?: string
  duration: string
} {
  const start = startsAt ? new Date(startsAt) : null
  const end = endsAt ? new Date(endsAt) : null
  if (!start || Number.isNaN(start.getTime())) {
    return { date: '—', time: '—', duration: '—' }
  }

  const date = new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(start)

  const time = new Intl.DateTimeFormat('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(start)

  let endTime: string | undefined
  let duration = '—'
  if (durationMinutes && durationMinutes > 0) {
    if (durationMinutes < 60) duration = `${durationMinutes} min`
    else {
      const h = Math.round((durationMinutes / 60) * 10) / 10
      duration = `${h} hrs`
    }
  } else if (end && !Number.isNaN(end.getTime())) {
    endTime = new Intl.DateTimeFormat('en-NG', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(end)
    const mins = Math.round((end.getTime() - start.getTime()) / 60_000)
    if (mins > 0) {
      if (mins < 60) duration = `${mins} min`
      else if (mins < 24 * 60) {
        const h = Math.round((mins / 60) * 10) / 10
        duration = `${h} hrs`
      } else {
        duration = `${Math.ceil(mins / (24 * 60))} days`
      }
    }
  }

  return { date, time, endTime, duration }
}

function locationTypeToFormat(locationType: string): EventFormat {
  const v = locationType.toUpperCase().replace(/-/g, '_')
  if (v === 'VIRTUAL' || v === 'ONLINE') return 'virtual'
  return 'in_person'
}

function parseCategory(value: string): EventCategory[] {
  const s = value.trim()
  if (!s) return []
  const known: EventCategory[] = [
    'Finance',
    'Wellness',
    'Motherhood',
    'Networking',
    'Career',
    'Business',
    'Virtual',
  ]
  const match = known.find((c) => c.toLowerCase() === s.toLowerCase())
  if (match) return [match]
  return [s as EventCategory]
}

const SPEAKER_TONES: EventSpeaker['tagTone'][] = [
  'violet',
  'sky',
  'orange',
  'emerald',
]

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function hashColor(seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  const colors = ['#7c3aed', '#2563eb', '#ea580c', '#059669', '#db2777']
  return colors[Math.abs(h) % colors.length]
}

export type EventListPage = {
  events: DangEvent[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

/** `GET /events` — bare array or `{ items, page, pageSize, total, … }`. */
export function normalizeEventListPage(raw: unknown): EventListPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const events = unwrapList(raw)
    .map((item) => normalizeEventSummary(item))
    .filter((e): e is DangEvent => e !== null)

  const page = pickNumber(body.page) || 1
  const pageSize =
    pickNumber(body.pageSize, body.limit)
    || (events.length > 0 ? events.length : 15)
  const total = pickNumber(body.total) || events.length
  const totalPages =
    pickNumber(body.totalPages)
    || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return {
    events,
    page,
    pageSize,
    total,
    totalPages,
    hasNext: pickBool(body.hasNext),
    hasPrevious: pickBool(body.hasPrevious),
  }
}

export function normalizeEventList(raw: unknown): DangEvent[] {
  return normalizeEventListPage(raw).events
}

export function normalizeEventSummary(raw: unknown): DangEvent | null {
  const row = asRecord(raw)
  if (!row) return null

  const id = pickString(row.id)
  if (!id) return null

  const startsAt = pickString(row.startsAt, row.startAt, row.startTime)
  const endsAt = pickString(row.endsAt, row.endAt, row.endTime)
  const durationMinutes = pickNumber(row.durationMinutes, row.durationMin)
  const { date, time, endTime, duration } = formatEventDateTime(
    startsAt,
    endsAt,
    durationMinutes > 0 ? durationMinutes : undefined,
  )

  const locationType = pickString(row.locationType, row.format)
  const format = locationTypeToFormat(locationType)
  const address = pickString(row.address, row.location, row.venue)
  const cityRaw =
    pickString(row.city, row.locationCity) || address.split(',')[0] || ''
  const city =
    format === 'virtual'
      ? 'Online'
      : cityRaw.trim() || '—'

  const priceMinorRaw = pickFiniteNumber(
    row.priceMinorUnits,
    row.ticketPriceMinorUnits,
    row.amountMinorUnits,
  )
  const priceNgn =
    (priceMinorRaw != null && priceMinorRaw > 0 ? minorUnitsToNgn(priceMinorRaw) : 0)
    || pickNumber(row.priceNgn, row.priceMinor, row.ticketPrice)
  const isFree =
    !pickBool(row.isPaid)
    && (pickBool(row.isFree) || priceMinorRaw == null || priceMinorRaw <= 0)
    && priceNgn <= 0

  const capacity = pickFiniteNumber(
    row.capacity,
    row.seatsTotal,
    row.maxCapacity,
  )
  const hasLimitedSeats = capacity != null && capacity > 0
  const seatsRemainingRaw = pickFiniteNumber(
    row.seatsRemaining,
    row.remainingSeats,
  )
  let seatsTotal = 0
  let seatsTaken = 0
  let remaining = 0
  let seatsLabel: string | undefined

  if (hasLimitedSeats) {
    seatsTotal = capacity
    const seatsRemaining =
      seatsRemainingRaw != null ? seatsRemainingRaw : capacity
    remaining = Math.max(0, seatsRemaining)
    const takenFromApi = pickNumber(
      row.seatsTaken,
      row.registeredCount,
      row.attendeeCount,
      row.rsvpCount,
    )
    seatsTaken =
      seatsRemainingRaw != null
        ? Math.max(0, capacity - remaining)
        : Math.min(takenFromApi, capacity)
    seatsLabel =
      remaining <= 0
        ? 'Full'
        : remaining <= 10
          ? `${remaining} seats remaining`
          : `${remaining} seats left`
  }

  const categoryRaw = pickString(row.category, ...(Array.isArray(row.categories) ? row.categories : []))
  const categories = parseCategory(categoryRaw)
  if (format === 'virtual' && !categories.includes('Virtual')) {
    categories.push('Virtual')
  }

  return {
    id,
    slug: id,
    title: pickString(row.title, row.name) || 'Event',
    host: pickString(row.organizerName, row.hostName, row.host) || 'Dang',
    hostHandle: pickString(row.organizerHandle, row.hostHandle, 'dang').replace(/^@/, ''),
    categories,
    format,
    locationType: locationType || undefined,
    date,
    time,
    endTime,
    duration,
    location: address || (format === 'virtual' ? 'Online' : '—'),
    city,
    priceLabel: isFree ? 'Free' : formatNgn(priceNgn),
    priceMinor: isFree ? undefined : Math.round(priceNgn),
    currency: pickString(row.currency) || 'NGN',
    isFree,
    hasLimitedSeats,
    seatsTotal,
    seatsTaken,
    seatsLabel,
    featured: pickBool(row.featured, row.isFeatured),
    organizer: pickString(row.organizerName, row.organizer) || 'Dang',
    description:
      stripHtml(pickString(row.description, row.summary) || ''),
    learnings: [],
    highlights: [],
    imageGradient: 'from-primary-500 to-primary-700',
    imageUrl: pickString(row.imageUrl, row.coverUrl, row.thumbnailUrl) || undefined,
    startsAt: startsAt || undefined,
    endsAt: endsAt || undefined,
    isFull: hasLimitedSeats && remaining <= 0,
    isSaved: pickBool(row.isSaved, row.saved),
    isOnWaitlist: (() => {
      const waitlist = asRecord(row.waitlist)
      if (pickBool(row.onWaitlist, row.isOnWaitlist)) return true
      const mine = waitlist?.mine
      if (mine != null && mine !== false) return true
      return false
    })(),
    userTicketId:
      pickString(
        row.ticketId,
        row.myTicketId,
        asRecord(row.myTicket)?.id,
        asRecord(row.myTicket)?.ticketId,
        asRecord(row.myTicket)?.reference,
      ) || undefined,
    platformUrl: pickString(row.platformUrl, row.meetingUrl, row.joinUrl) || undefined,
    eventType: pickString(row.type, row.eventType) || undefined,
    transitInfo: pickString(row.transitInfo, row.transit) || undefined,
    parkingInfo:
      pickString(row.parkingInfo, row.parkingNotes, row.parking) || undefined,
    emergencyContact:
      pickString(row.emergencyContact, row.emergencyPhone) || undefined,
    organizerContact:
      pickString(row.organizerContact, row.organizerPhone) || undefined,
    hasLiveRoom: pickBool(row.hasLiveRoom, row.has_live_room),
    liveStartedAt:
      pickString(row.startedAt, row.liveStartedAt, row.started_at)
      || undefined,
  }
}

export type EventDetailBundle = {
  event: DangEvent
  agenda: AgendaItem[]
  speakers: EventSpeaker[]
  faqs: EventFaq[]
  requirements: string[]
}

export function normalizeEventDetail(raw: unknown): EventDetailBundle | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null

  const event = normalizeEventSummary(body)
  if (!event) return null

  event.learnings = normalizeStringList(body.learnings, body.whatYouLearn)
  event.highlights = normalizeStringList(body.highlights, body.highlightsList)

  const agenda = normalizeAgenda(body.agendaItems, body.agenda)
  const speakers = normalizeSpeakers(body.speakers)
  const faqs = normalizeFaqs(body.faqs)
  const requirements = normalizeStringList(
    body.whatToBring,
    body.requirements,
    body.requirementItems,
  )

  return { event, agenda, speakers, faqs, requirements }
}

function normalizeStringList(...sources: unknown[]): string[] {
  for (const source of sources) {
    if (!Array.isArray(source)) continue
    const list = source
      .map((item) => (typeof item === 'string' ? item.trim() : pickString(asRecord(item)?.text, asRecord(item)?.label)))
      .filter(Boolean)
    if (list.length > 0) return list
  }
  return []
}

function normalizeAgenda(rawItems: unknown, rawAlt: unknown): AgendaItem[] {
  const list = Array.isArray(rawItems) ? rawItems : Array.isArray(rawAlt) ? rawAlt : []
  return list
    .map((item, index) => {
      const row = asRecord(item)
      if (!row) return null
      const id = pickString(row.id) || `agenda-${index}`
      const order = pickNumber(row.order) || index
      const agendaItem: AgendaItem = {
        id,
        start:
          pickString(row.time, row.startTime, row.startsAt, row.start) || '—',
        end: pickString(row.endTime, row.endsAt, row.end) || '—',
        title: pickString(row.title, row.name) || 'Session',
        description: pickString(row.description, row.summary) || '',
      }
      return { order, item: agendaItem }
    })
    .filter((row): row is { order: number; item: AgendaItem } => row !== null)
    .sort((a, b) => a.order - b.order)
    .map((row) => row.item)
}

function normalizeSpeakers(raw: unknown): EventSpeaker[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item, index) => {
      const row = asRecord(item)
      if (!row) return null
      const name = pickString(row.name, row.fullName) || 'Speaker'
      const id = pickString(row.id) || `speaker-${index}`
      const speaker: EventSpeaker = {
        id,
        name,
        role: pickString(row.role, row.title) || '',
        company: pickString(row.company, row.organization) || '',
        tag: pickString(row.tag, row.topic, row.type) || 'Speaker',
        tagTone: SPEAKER_TONES[index % SPEAKER_TONES.length],
        initials: initialsFromName(name),
        color: hashColor(id),
      }
      const avatar = pickString(row.avatarUrl, row.photoUrl, row.imageUrl)
      if (avatar) speaker.avatarUrl = avatar
      return speaker
    })
    .filter((row): row is EventSpeaker => row !== null)
}

function normalizeFaqs(raw: unknown): EventFaq[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item, index) => {
      const row = asRecord(item)
      if (!row) return null
      const question = pickString(row.question, row.title)
      const answer = pickString(row.answer, row.body)
      if (!question) return null
      return {
        id: pickString(row.id) || `faq-${index}`,
        question,
        answer: answer || '',
      }
    })
    .filter((row): row is EventFaq => row !== null)
}

export type MyEventsRow = {
  event: DangEvent
  reg: MyEventRegistration
}

export function normalizeMyEvents(raw: unknown): MyEventsRow[] {
  const rows: MyEventsRow[] = []

  for (const item of unwrapList(raw)) {
    const row = asRecord(item)
    if (!row) continue

    const nestedEvent = asRecord(row.event) ?? row
    const event = normalizeEventSummary(nestedEvent)
    if (!event) continue

    const statusRaw = pickString(
      row.status,
      row.registrationStatus,
      row.tab,
    ).toLowerCase()

    let status: MyEventRegistration['status'] = 'registered'
    if (statusRaw.includes('save')) status = 'saved'
    else if (statusRaw.includes('complete') || statusRaw.includes('past')) {
      status = 'completed'
    } else if (statusRaw.includes('cancel')) status = 'cancelled'

    const ticketId = pickString(row.ticketId, row.id, event.userTicketId)

    const reg: MyEventRegistration = {
      eventId: event.id,
      status,
      ticketId: ticketId || undefined,
      daysRemaining: pickNumber(row.daysRemaining, row.daysUntil) || undefined,
      hasRecording: pickBool(row.hasRecording, row.recordingAvailable),
    }

    rows.push({ event, reg })
  }

  return rows
}

export type EventPriceQuote = {
  ticketNgn: number
  processingFeeNgn: number
  discountNgn: number
  totalNgn: number
  currency: string
}

export function normalizeEventPrice(raw: unknown): EventPriceQuote | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null

  const ticketMinor = pickNumber(
    body.priceMinorUnits,
    body.ticketMinorUnits,
    body.amountMinorUnits,
    body.subtotalMinorUnits,
  )
  const feeMinor = pickNumber(body.processingFeeMinorUnits, body.feeMinorUnits)
  const discountMinor = pickNumber(body.discountMinorUnits, body.couponDiscountMinorUnits)
  const totalMinor = pickNumber(body.totalMinorUnits, body.totalAmountMinorUnits)

  const ticketNgn = minorUnitsToNgn(ticketMinor) || pickNumber(body.ticketNgn, body.priceNgn)
  const processingFeeNgn =
    minorUnitsToNgn(feeMinor) || pickNumber(body.processingFeeNgn, body.feeNgn)
  const discountNgn = minorUnitsToNgn(discountMinor)
  const totalNgn =
    minorUnitsToNgn(totalMinor)
    || pickNumber(body.totalNgn)
    || ticketNgn + processingFeeNgn - discountNgn

  return {
    ticketNgn,
    processingFeeNgn,
    discountNgn,
    totalNgn,
    currency: pickString(body.currency) || 'NGN',
  }
}

export type EventTicketView = {
  ticketId: string
  reference: string
  qrCodeUrl: string | null
  qrCodeData: string | null
  attendeeName: string
  attendeeEmail: string
}

export function normalizeEventTicket(raw: unknown): EventTicketView | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null

  const ticketId = pickString(body.id, body.ticketId)
  if (!ticketId) return null

  return {
    ticketId,
    reference: pickString(body.reference, body.ticketCode, body.code) || ticketId,
    qrCodeUrl: pickString(body.qrCodeUrl, body.qrUrl, body.qrImageUrl) || null,
    qrCodeData: pickString(body.qrCode, body.qrPayload) || null,
    attendeeName: pickString(body.fullName, body.attendeeName) || '',
    attendeeEmail: pickString(body.email, body.attendeeEmail) || '',
  }
}

export type EventRsvpResult = {
  ticketId: string | null
  reference: string | null
  checkoutUrl: string | null
  amountNgn: number
}

export function normalizeEventRsvpResult(raw: unknown): EventRsvpResult | null {
  const body = unwrap(raw) ?? asRecord(raw)
  if (!body) return null

  const reference = pickString(
    body.reference,
    body.paymentReference,
    body.providerRef,
    asRecord(body.payment)?.reference,
  )

  const amountRaw = pickNumber(body.amount, body.amountMinorUnits, body.totalMinorUnits)
  const amountNgn =
    amountRaw >= 100_000 ? minorUnitsToNgn(amountRaw) : amountRaw

  return {
    ticketId: pickString(body.ticketId, body.id) || null,
    reference: reference || null,
    checkoutUrl: pickString(body.checkoutUrl, body.authorizationUrl) || null,
    amountNgn: amountNgn > 0 ? amountNgn : 0,
  }
}

export type CalendarMarker = 'registered' | 'available' | 'full' | 'past'

export type EventCalendarEntry = {
  id: string
  title: string
  startsAt: string
  date: string
  status: string
}

function calendarStatusToMarker(status: string): CalendarMarker {
  const s = status.toLowerCase()
  if (s.includes('register')) return 'registered'
  if (s.includes('full')) return 'full'
  if (s.includes('past')) return 'past'
  return 'available'
}

export function normalizeEventCalendarEntries(
  raw: unknown,
): EventCalendarEntry[] {
  const list = calendarList(raw)
  const entries: EventCalendarEntry[] = []

  for (const item of list) {
    const row = asRecord(item)
    if (!row) continue
    const id = pickString(row.id)
    const startsAt = pickString(row.startsAt, row.startAt, row.startTime)
    const date =
      pickString(row.date, row.day).slice(0, 10)
      || startsAt.slice(0, 10)
    if (!id || !date) continue
    entries.push({
      id,
      title: pickString(row.title, row.name) || 'Event',
      startsAt,
      date,
      status: pickString(row.status, row.marker).toUpperCase(),
    })
  }

  return entries
}

export function normalizeEventCalendar(
  raw: unknown,
): Record<string, CalendarMarker> {
  const markers: Record<string, CalendarMarker> = {}

  for (const entry of normalizeEventCalendarEntries(raw)) {
    const marker = calendarStatusToMarker(entry.status)
    const existing = markers[entry.date]
    if (!existing || marker === 'registered') {
      markers[entry.date] = marker
    }
  }

  return markers
}

export function eventsListQueryToParams(filters: {
  category?: string
  when?: string
  q?: string
  price?: 'free' | 'paid'
  virtual?: boolean
  locationType?: string
}): Record<string, string> {
  const params: Record<string, string> = {}
  if (filters.category && filters.category !== 'All') {
    params.category = filters.category
  }
  if (filters.when) params.when = filters.when
  if (filters.q?.trim()) params.q = filters.q.trim()
  if (filters.price) params.price = filters.price
  if (filters.virtual === true) params.virtual = 'true'
  if (filters.virtual === false) params.virtual = 'false'
  if (filters.locationType) params.locationType = filters.locationType
  return params
}

export function eventDetailPath(event: Pick<DangEvent, 'id'>): string {
  return `/events/${event.id}`
}

export function eventReservePath(event: Pick<DangEvent, 'id'>): string {
  return `${eventDetailPath(event)}/reserve`
}

export const DETAIL_TABS: EventDetailTab[] = [
  'about',
  'agenda',
  'speakers',
  'requirements',
  'faqs',
  'location',
]