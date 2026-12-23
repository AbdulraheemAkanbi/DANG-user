import type {
  HelpArticle,
  HelpCategoryDetail,
  HelpCategorySummary,
  HelpSearchResult,
  SupportAttachment,
  SupportMessage,
  SupportReplyTime,
  SupportRequestStatus,
  SupportTicketCounts,
  SupportTicketDetail,
  SupportTicketSummary,
  SupportTicketsPage,
} from '@/types/help'

import {
  asRecord,
  pickBool,
  pickNumber,
  pickString,
  unwrap,
  unwrapList,
} from '@/lib/help/pick'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isHelpCategoryId(value: string): boolean {
  return UUID_RE.test(value)
}

function normalizeTicketStatus(...sources: unknown[]): SupportRequestStatus {
  const value =
    sources
      .map((s) => pickString(s))
      .find(Boolean)
      ?.toUpperCase()
      .replace(/-/g, '_')
    ?? ''
  if (value === 'RESOLVED') return 'resolved'
  if (value === 'NOT_RESOLVED') return 'not_resolved'
  if (value === 'REQUIRES_ACTION') return 'requires_action'
  if (value === 'IN_PROGRESS' || value === 'OPEN') return 'in_progress'
  if (value.includes('RESOLV') && !value.includes('NOT')) return 'resolved'
  if (
    value.includes('NOT_RESOLV')
    || value === 'CLOSED'
    || value === 'CANCELLED'
  ) {
    return 'not_resolved'
  }
  if (
    value.includes('REQUIRE')
    || value.includes('WAITING')
    || value.includes('MEMBER')
    || value === 'ACTION_REQUIRED'
  ) {
    return 'requires_action'
  }
  return 'in_progress'
}

function formatTicketRef(id: string, raw: unknown): string {
  const row = asRecord(raw)
  const ref = pickString(
    raw,
    row?.code,
    row?.reference,
    row?.ticketNumber,
    row?.ticketRef,
    row?.number,
  )
  if (ref) return ref.startsWith('#') ? ref : `#${ref}`
  if (id) return `#${id.slice(0, 8).toUpperCase()}`
  return '#—'
}

function parseIsoDate(iso: string): Date | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

function formatSubmittedDate(iso: string): { date: string; time: string } {
  const d = parseIsoDate(iso)
  if (!d) return { date: '—', time: '' }
  return {
    date: d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    time: d.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }),
  }
}

function relativeTimeFromIso(iso: string): string {
  const d = parseIsoDate(iso)
  if (!d) return '—'
  const diffMs = Date.now() - d.getTime()
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 48) return `${hours} hr${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days < 14) return `${days} day${days === 1 ? '' : 's'} ago`
  return formatSubmittedDate(iso).date
}

function normalizeArticle(raw: unknown, index: number): HelpArticle | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id, row.articleId, row.questionId) || `article-${index}`
  const question = pickString(row.question, row.title, row.name)
  const answer = pickString(row.answer, row.body, row.content, row.markdown)
  const categoryId =
    pickString(row.categoryId, asRecord(row.category)?.id) || undefined
  if (!question) return null
  return { id, question, answer, categoryId }
}

function normalizeCategorySummary(raw: unknown, index: number): HelpCategorySummary | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id, row.categoryId) || `category-${index}`
  const name = pickString(row.name, row.title)
  if (!name) return null
  return {
    id,
    name,
    description: pickString(row.description, row.summary, row.subtitle),
    icon: pickString(row.icon, row.iconName) || 'help-circle',
    color: pickString(row.color, row.colour) || '#817CE6',
    questionCount: pickNumber(
      row.questionCount,
      row.questionsCount,
      row.articleCount,
      row.count,
    ),
  }
}

export function normalizeHelpCategories(raw: unknown): HelpCategorySummary[] {
  return unwrapList(raw)
    .map((row, i) => normalizeCategorySummary(row, i))
    .filter((c): c is HelpCategorySummary => Boolean(c))
}

export function normalizeHelpCategoryDetail(
  raw: unknown,
  categoryId: string,
): HelpCategoryDetail | null {
  const data = unwrap(raw) ?? {}
  const base =
    normalizeCategorySummary({ ...data, id: categoryId }, 0)
    ?? ({
      id: categoryId,
      name: pickString(data.name, data.title) || 'Help topic',
      description: pickString(data.description),
      icon: pickString(data.icon) || 'help-circle',
      color: pickString(data.color) || '#817CE6',
      questionCount: 0,
    } satisfies HelpCategorySummary)

  const articlesRaw =
    unwrapList(data.questions).length > 0
      ? unwrapList(data.questions)
      : unwrapList(data.articles)

  const articles = articlesRaw
    .map((row, i) => normalizeArticle(row, i))
    .filter((a): a is HelpArticle => Boolean(a))

  return {
    ...base,
    questionCount: base.questionCount || articles.length,
    articles,
  }
}

export function normalizeHelpArticle(raw: unknown): HelpArticle | null {
  const data = unwrap(raw) ?? {}
  return normalizeArticle(data, 0)
}

export function normalizeHelpSearch(
  raw: unknown,
  page: number,
  pageSize: number,
): HelpSearchResult {
  const data = unwrap(raw) ?? {}
  const articles = unwrapList(data)
    .length > 0
      ? unwrapList(data)
      : unwrapList(data.items).length > 0
        ? unwrapList(data.items)
        : unwrapList(data.results)

  const normalized = articles
    .map((row, i) => normalizeArticle(row, i))
    .filter((a): a is HelpArticle => Boolean(a))

  const total = pickNumber(data.total, data.totalCount, normalized.length)
  const hasMore =
    pickBool(data.hasMore, data.hasNext)
    || page * pageSize < total

  return {
    articles: normalized,
    total,
    page,
    pageSize,
    hasMore,
  }
}

function normalizeAttachment(raw: unknown, index: number): SupportAttachment | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id, row.attachmentId) || `att-${index}`
  const contentType = pickString(row.contentType, row.mimeType) || undefined
  const name =
    pickString(row.name, row.fileName, row.filename)
    || (contentType?.startsWith('image/') ? 'Image attachment' : 'Attachment')
  const bytes = pickNumber(row.sizeBytes, row.size, row.fileSize)
  const size =
    bytes > 0
      ? bytes >= 1_048_576
        ? `${(bytes / 1_048_576).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`
      : pickString(row.sizeLabel) || '—'
  return { id, name, size, contentType }
}

function normalizeMessage(raw: unknown, index: number): SupportMessage | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id, row.messageId) || `msg-${index}`
  const text = pickString(row.body, row.text, row.message)

  const attachments = unwrapList(row.attachments)
    .map((a, i) => normalizeAttachment(a, i))
    .filter((a): a is SupportAttachment => Boolean(a))

  if (!text && attachments.length === 0) return null

  const hasFromStaff = typeof row.fromStaff === 'boolean'
  const sender = pickString(
    row.senderType,
    row.from,
    row.authorType,
    row.role,
  ).toUpperCase()
  const isMember = hasFromStaff
    ? !pickBool(row.fromStaff)
    : pickBool(row.isMember, row.isMe, row.fromMember)
      || sender.includes('MEMBER')
      || sender === 'USER'

  const createdAt = pickString(
    row.createdAt,
    row.sentAt,
    row.timestamp,
    row.date,
  )
  const d = parseIsoDate(createdAt)
  const dateLabel = d
    ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : undefined

  return {
    id,
    from: isMember ? 'user' : 'support',
    text,
    time: d
      ? d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
      : pickString(row.time) || '',
    dateLabel,
    attachments: attachments.length > 0 ? attachments : undefined,
  }
}

function normalizeTicketSummary(raw: unknown, index: number): SupportTicketSummary | null {
  const row = asRecord(raw)
  if (!row) return null
  const id = pickString(row.id, row.ticketId) || `ticket-${index}`
  const subject = pickString(row.subject, row.title) || 'Support request'
  const body = pickString(row.body, row.message, row.preview, row.excerpt)
  const category = asRecord(row.category)
  const categoryName =
    pickString(category?.name, row.categoryName, row.categoryLabel)
    || 'General'
  const categoryId =
    pickString(category?.id, row.categoryId) || null

  const status = normalizeTicketStatus(
    row.displayStatus,
    row.status,
    row.state,
  )
  const createdAt = pickString(row.createdAt, row.submittedAt, row.openedAt)
  const updatedAt = pickString(
    row.updatedAt,
    row.lastActivityAt,
    row.lastUpdatedAt,
    createdAt,
  )
  const { date, time } = formatSubmittedDate(createdAt)

  return {
    id,
    ticketId: formatTicketRef(id, row),
    subject,
    body,
    category: categoryName,
    categoryId,
    status,
    submittedAt: date,
    submittedTime: time,
    lastUpdated: relativeTimeFromIso(updatedAt),
    relativeTime: relativeTimeFromIso(updatedAt),
  }
}

export function normalizeSupportTicketsList(raw: unknown): SupportTicketSummary[] {
  return unwrapList(raw)
    .map((row, i) => normalizeTicketSummary(row, i))
    .filter((t): t is SupportTicketSummary => Boolean(t))
}

/** `GET /support/tickets` — array or `{ items, page, pageSize, total, … }`. */
export function normalizeSupportTicketsPage(
  raw: unknown,
  fallbackPage: number,
  fallbackPageSize: number,
): SupportTicketsPage {
  const body = unwrap(raw) ?? asRecord(raw) ?? {}
  const items = normalizeSupportTicketsList(raw)

  const page = pickNumber(body.page) || fallbackPage
  const pageSize =
    pickNumber(body.pageSize, body.limit) || fallbackPageSize
  const total = pickNumber(body.total, body.totalCount) || items.length
  const totalPages =
    pickNumber(body.totalPages)
    || (pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1)

  return {
    items,
    page,
    pageSize,
    total,
    totalPages,
  }
}

export function normalizeSupportTicketDetail(raw: unknown): SupportTicketDetail | null {
  const data = unwrap(raw) ?? {}
  const summary = normalizeTicketSummary(data, 0)
  if (!summary) return null

  const messagesRaw =
    unwrapList(data.messages).length > 0
      ? unwrapList(data.messages)
      : unwrapList(data.conversation)

  const messages = messagesRaw
    .map((m, i) => normalizeMessage(m, i))
    .filter((m): m is SupportMessage => Boolean(m))

  const topAttachments = unwrapList(data.attachments)
    .map((a, i) => normalizeAttachment(a, i))
    .filter((a): a is SupportAttachment => Boolean(a))
  const fromMessages = messages.flatMap((m) => m.attachments ?? [])
  const seen = new Set<string>()
  const attachments = [...topAttachments, ...fromMessages].filter((a) => {
    if (seen.has(a.id)) return false
    seen.add(a.id)
    return true
  })

  return {
    ...summary,
    body: summary.body || messages.find((m) => m.from === 'user')?.text || '',
    messages,
    attachments,
  }
}

export function normalizeSupportTicketCounts(raw: unknown): SupportTicketCounts {
  const data = unwrap(raw) ?? {}
  const byStatus = asRecord(data.byStatus) ?? asRecord(data.counts) ?? data

  const resolved = pickNumber(
    byStatus.resolved,
    byStatus.RESOLVED,
    data.resolved,
    data.resolvedCount,
  )
  const open = pickNumber(
    byStatus.open,
    byStatus.OPEN,
    data.open,
    data.openCount,
  )
  const inProgressFromStatuses =
    pickNumber(byStatus.IN_PROGRESS, byStatus.in_progress)
    + pickNumber(byStatus.REQUIRES_ACTION, byStatus.requires_action)
    + pickNumber(byStatus.NOT_RESOLVED, byStatus.not_resolved)
  const inProgress =
    inProgressFromStatuses > 0
      ? inProgressFromStatuses
      : pickNumber(
          byStatus.inProgress,
          data.inProgress,
          data.inProgressCount,
          open,
        )
  const total = pickNumber(
    data.total,
    data.all,
    data.totalCount,
    resolved + inProgress,
  )

  return {
    total: total || resolved + inProgress,
    open: open || inProgress,
    inProgress: inProgress || open,
    resolved,
  }
}

export function normalizeSupportReplyTime(raw: unknown): SupportReplyTime {
  const data = unwrap(raw) ?? {}
  const minutes = pickNumber(
    data.averageMinutes,
    data.avgMinutes,
    data.minutes,
    data.replyTimeMinutes,
  )
  const label =
    pickString(data.label, data.message, data.text)
    || (minutes > 0
      ? `Avg. reply in ${minutes} mins`
      : 'We typically reply within one business day')

  return { label, minutes: minutes > 0 ? minutes : null }
}

/** API `status` filter — only these values are accepted by `GET /support/tickets`. */
export type SupportTicketApiStatus =
  | 'IN_PROGRESS'
  | 'REQUIRES_ACTION'
  | 'RESOLVED'
  | 'NOT_RESOLVED'

export function mapRequestsTabToApiStatus(
  tab: 'all' | 'in_progress' | 'resolved',
): SupportTicketApiStatus | undefined {
  if (tab === 'resolved') return 'RESOLVED'
  if (tab === 'in_progress') return 'IN_PROGRESS'
  return undefined
}

export function filterTicketsForTab(
  list: SupportTicketSummary[],
  tab: 'all' | 'in_progress' | 'resolved',
): SupportTicketSummary[] {
  if (tab === 'resolved') {
    return list.filter((t) => t.status === 'resolved')
  }
  if (tab === 'in_progress') {
    return list.filter(
      (t) =>
        t.status === 'in_progress'
        || t.status === 'requires_action'
        || t.status === 'not_resolved',
    )
  }
  return list
}