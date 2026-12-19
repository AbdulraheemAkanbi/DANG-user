import type { BillingInterval, MembershipPlanId } from '@/lib/auth/membership-plans'
import { MEMBERSHIP_PLANS } from '@/lib/auth/membership-plans'
import type { ApiMembershipTier } from '@/lib/payments/subscription-checkout'

export type SubscriptionPlanOption = {
  apiPlanId: string
  membershipPlanId: MembershipPlanId
  tier: ApiMembershipTier
  name: string
  description: string | null
  recommended: boolean
  benefits: string[]
  monthlyPriceNgn: number
  yearlyPriceNgn: number
  sortOrder: number
}

const TIER_TO_MEMBERSHIP_ID: Record<string, MembershipPlanId | null> = {
  BABY: 'baby',
  BOSS: 'boss',
  LEADER: 'leader',
  FREE: null,
}

const FALLBACK_BY_MEMBERSHIP = Object.fromEntries(
  MEMBERSHIP_PLANS.map((p) => [p.id, p]),
) as Record<MembershipPlanId, (typeof MEMBERSHIP_PLANS)[number]>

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

function pickNumber(...values: unknown[]): number {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return 0
}

/** API `amountMinorUnits` for NGN is kobo (1 NGN = 100). */
export function minorUnitsToNgn(amountMinorUnits: number): number {
  if (!Number.isFinite(amountMinorUnits) || amountMinorUnits <= 0) return 0
  return amountMinorUnits / 100
}

function priceNgnForCycle(
  billingCycles: unknown,
  cycle: 'MONTHLY' | 'ANNUAL',
): number {
  if (!Array.isArray(billingCycles)) return 0

  for (const entry of billingCycles) {
    const row = asRecord(entry)
    if (!row || pickString(row.cycle).toUpperCase() !== cycle) continue

    const prices = Array.isArray(row.prices) ? row.prices : []
    for (const price of prices) {
      const p = asRecord(price)
      if (!p || pickString(p.currency).toUpperCase() !== 'NGN') continue
      const minor = pickNumber(p.amountMinorUnits)
      return minorUnitsToNgn(minor)
    }
  }

  return 0
}

function normalizeBenefits(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
}

function normalizeTierPlan(raw: unknown): SubscriptionPlanOption | null {
  const row = asRecord(raw)
  if (!row) return null

  const tier = pickString(row.tier).toUpperCase()
  const membershipPlanId = TIER_TO_MEMBERSHIP_ID[tier] ?? null
  if (!membershipPlanId) return null

  if (pickBool(row.isActive) === false) return null

  const apiPlanId = pickString(row.id)
  if (!apiPlanId) return null

  const monthlyPriceNgn = priceNgnForCycle(row.billingCycles, 'MONTHLY')
  const yearlyPriceNgn = priceNgnForCycle(row.billingCycles, 'ANNUAL')

  const fallback = FALLBACK_BY_MEMBERSHIP[membershipPlanId]
  let benefits = normalizeBenefits(row.benefits)
  if (benefits.length === 0) {
    benefits = [...fallback.benefits]
  }

  const name = pickString(row.title, row.name) || fallback.name
  const recommended = pickBool(row.recommended)

  return {
    apiPlanId,
    membershipPlanId,
    tier: tier as ApiMembershipTier,
    name,
    description: pickString(row.description) || null,
    recommended,
    benefits,
    monthlyPriceNgn:
      monthlyPriceNgn > 0 ? monthlyPriceNgn : fallback.monthlyPriceNgn,
    yearlyPriceNgn: yearlyPriceNgn > 0 ? yearlyPriceNgn : fallback.yearlyPriceNgn,
    sortOrder: pickNumber(row.sortOrder),
  }
}

export function normalizePaymentTiers(raw: unknown): SubscriptionPlanOption[] {
  const nested = asRecord(raw)?.data
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(nested)
      ? nested
      : []

  const plans = list
    .map(normalizeTierPlan)
    .filter((p): p is SubscriptionPlanOption => Boolean(p))
    .sort((a, b) => a.sortOrder - b.sortOrder)

  if (!plans.some((p) => p.recommended) && plans.length > 0) {
    const boss = plans.find((p) => p.membershipPlanId === 'boss')
    const mid = plans[Math.floor(plans.length / 2)]
    const pick = boss ?? mid
    if (pick) pick.recommended = true
  }

  return plans
}

export function planAmountNgn(
  plan: SubscriptionPlanOption,
  billing: BillingInterval,
): number {
  return billing === 'yearly' ? plan.yearlyPriceNgn : plan.monthlyPriceNgn
}