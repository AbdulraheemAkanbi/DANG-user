import type { ApiBillingCycle, ApiMembershipTier } from '@/lib/payments/subscription-checkout'
import { minorUnitsToNgn } from '@/lib/payments/tiers'

export type SubscriptionLifecycleStatus =
  | 'active'
  | 'paused'
  | 'canceling'
  | 'canceled'
  | 'none'
  | 'unknown'

export type MemberSubscription = {
  id: string | null
  planName: string
  tier: ApiMembershipTier | null
  billingCycle: ApiBillingCycle | null
  status: SubscriptionLifecycleStatus
  statusLabel: string
  renewsAt: string | null
  endsAt: string | null
  pausedUntil: string | null
  cancelAtPeriodEnd: boolean
}

export type SavedPaymentCard = {
  id: string
  brand: string
  last4: string
  expMonth: number | null
  expYear: number | null
  isDefault: boolean
}

export type PaymentHistoryStatus =
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'REFUNDED'
  | 'UNKNOWN'

export type PaymentHistoryKind =
  | 'MEMBERSHIP'
  | 'EVENT_TICKET'
  | 'COURSE'
  | 'OTHER'
  | 'UNKNOWN'

export type PaymentHistoryRow = {
  id: string
  title: string
  amountNgn: number
  status: PaymentHistoryStatus
  kind: PaymentHistoryKind
  paidAt: string | null
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickBool(...values: unknown[]): boolean {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return false
}

function pickNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return null
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  const root = asRecord(raw)
  if (!root) return []
  for (const key of ['data', 'items', 'payments', 'results', 'rows']) {
    const nested = root[key]
    if (Array.isArray(nested)) return nested
  }
  const nestedData = asRecord(root.data)
  if (nestedData) {
    for (const key of ['items', 'payments', 'results']) {
      const list = nestedData[key]
      if (Array.isArray(list)) return list
    }
  }
  return []
}

function unwrapEntity(raw: unknown): Record<string, unknown> | null {
  const root = asRecord(raw)
  if (!root) return null
  const nested = asRecord(root.data)
  return nested ?? root
}

function coerceIsoDate(...values: unknown[]): string | null {
  const s = pickString(...values)
  return s || null
}

function coerceAmountNgn(raw: number | null): number {
  if (raw == null || !Number.isFinite(raw)) return 0
  if (raw >= 100_000 && Number.isInteger(raw)) return minorUnitsToNgn(raw)
  return raw
}

const TIER_LABEL: Record<string, string> = {
  BABY: 'Dang Baby',
  BOSS: 'Dang Boss',
  LEADER: 'Dang Leader',
}

function normalizeBillingCycle(raw: string): ApiBillingCycle | null {
  const v = raw.toUpperCase()
  if (v === 'MONTHLY' || v === 'MONTH') return 'MONTHLY'
  if (v === 'ANNUAL' || v === 'YEARLY' || v === 'YEAR') return 'ANNUAL'
  return null
}

function normalizeTier(raw: string): ApiMembershipTier | null {
  const v = raw.toUpperCase()
  if (v === 'BABY' || v === 'BOSS' || v === 'LEADER') return v
  return null
}

function mapSubscriptionStatus(
  statusRaw: string,
  cancelAtPeriodEnd: boolean,
): { status: SubscriptionLifecycleStatus; label: string } {
  const status = statusRaw.toUpperCase()
  if (cancelAtPeriodEnd) {
    return { status: 'canceling', label: 'Cancels at period end' }
  }
  if (status === 'PAUSED' || status === 'SUSPENDED') {
    return { status: 'paused', label: 'Paused' }
  }
  if (status === 'ACTIVE' || status === 'TRIALING') {
    return { status: 'active', label: 'Active' }
  }
  if (
    status === 'CANCELLED'
    || status === 'CANCELED'
    || status === 'EXPIRED'
    || status === 'INACTIVE'
  ) {
    return { status: 'canceled', label: 'Ended' }
  }
  if (status === 'PENDING' || status === 'PENDING_PAYMENT') {
    return { status: 'unknown', label: 'Pending payment' }
  }
  if (!status) {
    return { status: 'unknown', label: 'Unknown' }
  }
  return {
    status: 'unknown',
    label: statusRaw.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
  }
}

export function normalizeMemberSubscription(raw: unknown): MemberSubscription | null {
  const body = unwrapEntity(raw)
  if (!body) return null

  const plan = asRecord(body.plan) ?? asRecord(body.membershipPlan) ?? body
  const tier =
    normalizeTier(
      pickString(body.tier, plan.tier, body.membershipTier, plan.membershipTier),
    ) ?? null

  const billingCycle =
    normalizeBillingCycle(
      pickString(
        body.billingCycle,
        body.cycle,
        plan.billingCycle,
        body.billingInterval,
      ),
    ) ?? null

  const planNameRaw = pickString(plan.title, plan.name, body.planName, body.title)
  const planName =
    planNameRaw
    || (tier ? TIER_LABEL[tier] ?? tier : '')
    || 'Membership'

  const cancelAtPeriodEnd = pickBool(
    body.cancelAtPeriodEnd,
    body.cancel_at_period_end,
    body.willCancelAtPeriodEnd,
  )

  const statusRaw = pickString(body.status, body.subscriptionStatus, body.state)
  const { status, label: statusLabel } = mapSubscriptionStatus(
    statusRaw,
    cancelAtPeriodEnd,
  )

  const id = pickString(body.id, body.subscriptionId) || null

  if (!id && !tier && !statusRaw && !planNameRaw) {
    return null
  }

  if (status === 'canceled' && !id && !statusRaw) return null

  return {
    id,
    planName,
    tier,
    billingCycle,
    status,
    statusLabel,
    renewsAt: coerceIsoDate(
      body.renewsAt,
      body.renewalDate,
      body.nextBillingDate,
      body.currentPeriodEnd,
      body.periodEnd,
    ),
    endsAt: coerceIsoDate(body.endsAt, body.endDate, body.accessEndsAt),
    pausedUntil: coerceIsoDate(body.pausedUntil, body.pauseEndsAt, body.resumeAt),
    cancelAtPeriodEnd,
  }
}

function formatCardBrand(raw: string): string {
  const v = raw.trim()
  if (!v) return 'Card'
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase()
}

export function normalizeSavedPaymentCards(raw: unknown): SavedPaymentCard[] {
  return unwrapList(raw)
    .map((item) => {
      const row = asRecord(item)
      if (!row) return null

      const id = pickString(row.id, row.cardId)
      if (!id) return null

      return {
        id,
        brand: formatCardBrand(pickString(row.brand, row.cardBrand, row.type)),
        last4: pickString(row.last4, row.lastFour, row.lastFourDigits) || '····',
        expMonth: pickNumber(row.expMonth, row.expiryMonth, row.exp_month),
        expYear: pickNumber(row.expYear, row.expiryYear, row.exp_year),
        isDefault: pickBool(row.isDefault, row.default, row.is_default),
      }
    })
    .filter((row): row is SavedPaymentCard => row !== null)
}

function normalizePaymentStatus(raw: string): PaymentHistoryStatus {
  const v = raw.toUpperCase()
  if (v === 'PENDING') return 'PENDING'
  if (v === 'SUCCESS' || v === 'SUCCEEDED' || v === 'PAID') return 'SUCCESS'
  if (v === 'FAILED') return 'FAILED'
  if (v === 'REFUNDED') return 'REFUNDED'
  return 'UNKNOWN'
}

function normalizePaymentKind(raw: string): PaymentHistoryKind {
  const v = raw.toUpperCase()
  if (v === 'MEMBERSHIP') return 'MEMBERSHIP'
  if (v === 'EVENT_TICKET') return 'EVENT_TICKET'
  if (v === 'COURSE') return 'COURSE'
  if (v === 'OTHER') return 'OTHER'
  return 'UNKNOWN'
}

export function normalizePaymentHistory(raw: unknown): PaymentHistoryRow[] {
  return unwrapList(raw)
    .map((item) => {
      const row = asRecord(item)
      if (!row) return null

      const id = pickString(row.id, row.paymentId, row.reference)
      if (!id) return null

      const amountNgn = coerceAmountNgn(
        pickNumber(
          row.amountNgn,
          row.amountInNgn,
          row.amount,
          row.totalAmount,
          row.amountMinorUnits,
        ),
      )

      const kind = normalizePaymentKind(pickString(row.kind, row.type, row.category))
      const title =
        pickString(row.title, row.description, row.narration, row.label)
        || (kind !== 'UNKNOWN' ? kind.replace(/_/g, ' ').toLowerCase() : 'Payment')

      return {
        id,
        title,
        amountNgn,
        status: normalizePaymentStatus(pickString(row.status, row.paymentStatus)),
        kind,
        paidAt: coerceIsoDate(
          row.paidAt,
          row.paid_at,
          row.completedAt,
          row.createdAt,
          row.created_at,
        ),
      }
    })
    .filter((row): row is PaymentHistoryRow => row !== null)
}

export function formatBillingDate(iso: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function paymentStatusLabel(status: PaymentHistoryStatus): string {
  switch (status) {
    case 'SUCCESS':
      return 'Paid'
    case 'PENDING':
      return 'Pending'
    case 'FAILED':
      return 'Failed'
    case 'REFUNDED':
      return 'Refunded'
    default:
      return 'Unknown'
  }
}

export function billingCycleLabel(cycle: ApiBillingCycle | null): string {
  if (cycle === 'MONTHLY') return 'Monthly'
  if (cycle === 'ANNUAL') return 'Yearly'
  return '—'
}