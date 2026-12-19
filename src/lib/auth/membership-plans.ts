export type MembershipPlanId = 'baby' | 'boss' | 'leader'

export type BillingInterval = 'monthly' | 'yearly'

export type MembershipPlan = {
  id: MembershipPlanId
  name: string
  recommended?: boolean
  benefits: string[]
  monthlyPriceNgn: number
  yearlyPriceNgn: number
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'baby',
    name: 'Dang Baby',
    benefits: [
      'Free expert led classes · 90 minutes',
      'Monthly therapy session',
      'Discount on products',
      'Early access to resources',
      'BTS content',
      'Member spotlight',
      'Access to newsletter',
    ],
    monthlyPriceNgn: 10_000,
    yearlyPriceNgn: 96_000,
  },
  {
    id: 'boss',
    name: 'Dang Boss',
    recommended: true,
    benefits: [
      'Free expert led classes · 90 minutes',
      'Exclusive DANG product testing',
      'Monthly therapy session',
      'Member spotlight',
      'Access to newsletter',
      'BTS content',
      'Early access to resources',
      'Discount on products',
    ],
    monthlyPriceNgn: 10_000,
    yearlyPriceNgn: 96_000,
  },
  {
    id: 'leader',
    name: 'Dang Leader',
    benefits: [
      'Free expert led classes · 90 minutes',
      'Monthly therapy session',
      'Private room',
      'Qualified business showcase on Instagram',
      'Exclusive DANG product testing',
      'BTS content',
      'Early access to resources',
      'Discount on products',
      'Affiliate link',
      'Access to newsletter',
      'Member spotlight',
    ],
    monthlyPriceNgn: 10_000,
    yearlyPriceNgn: 96_000,
  },
]

export function formatNgn(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function membershipPlanBadge(planId: MembershipPlanId | null | undefined) {
  if (!planId) return 'DANG Member'
  const plan = MEMBERSHIP_PLANS.find((p) => p.id === planId)
  return plan ? `${plan.name} Member` : 'DANG Member'
}