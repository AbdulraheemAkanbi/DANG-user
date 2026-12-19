import type { BillingInterval, MembershipPlanId } from '@/lib/auth/membership-plans'
import { MEMBERSHIP_PLANS } from '@/lib/auth/membership-plans'

export type PaymentProvider = 'PAYSTACK'
export type ApiMembershipTier = 'BABY' | 'BOSS' | 'LEADER'
export type ApiBillingCycle = 'MONTHLY' | 'ANNUAL'

export type InitializeSubscriptionPayload = {
  provider: PaymentProvider
  billingCycle: ApiBillingCycle
  currency: 'NGN'
  tier?: ApiMembershipTier
  planId?: string
}

export type NormalizedSubscriptionCheckout = {
  reference: string
  amountNgn: number
}

const PLAN_ID_TO_TIER: Record<MembershipPlanId, ApiMembershipTier> = {
  baby: 'BABY',
  boss: 'BOSS',
  leader: 'LEADER',
}

export function membershipPlanIdToTier(
  planId: MembershipPlanId,
): ApiMembershipTier {
  return PLAN_ID_TO_TIER[planId]
}

export function billingIntervalToCycle(
  interval: BillingInterval,
): ApiBillingCycle {
  return interval === 'yearly' ? 'ANNUAL' : 'MONTHLY'
}

export function membershipPlanAmountNgn(
  planId: MembershipPlanId,
  interval: BillingInterval,
): number {
  const plan = MEMBERSHIP_PLANS.find((p) => p.id === planId)
  if (!plan) return 0
  return interval === 'yearly' ? plan.yearlyPriceNgn : plan.monthlyPriceNgn
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function pickString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return null
}

function pickNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return value
    }
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      if (Number.isFinite(parsed) && parsed > 0) return parsed
    }
  }
  return null
}

/** Coerce API amount to naira (handles kobo when value looks like smallest unit). */
function coerceAmountNgn(raw: number | null): number | null {
  if (raw == null) return null
  if (raw >= 100_000 && Number.isInteger(raw)) {
    return raw / 100
  }
  return raw
}

export function normalizeSubscriptionCheckout(
  raw: unknown,
): NormalizedSubscriptionCheckout | null {
  const root = asRecord(raw)
  const nested = root ? asRecord(root.data) : null
  const body = nested ?? root
  if (!body) return null

  const reference = pickString(
    body.reference,
    body.paymentReference,
    body.paystackReference,
    body.transactionReference,
    asRecord(body.paystack)?.reference,
    asRecord(body.authorization)?.reference,
  )

  if (!reference) return null

  const amountNgn =
    coerceAmountNgn(
      pickNumber(
        body.amountNgn,
        body.amountInNaira,
        body.amountInNgn,
        body.totalAmountNgn,
      ),
    )
    ?? coerceAmountNgn(
      pickNumber(body.amount, body.totalAmount, body.payableAmount),
    )
    ?? 0

  return { reference, amountNgn }
}