import type { SupportRequestStatus } from '@/types/help'

export type { SupportRequestStatus } from '@/types/help'
export type {
  HelpArticle,
  HelpCategoryDetail,
  HelpCategorySummary,
  SupportMessage,
  SupportTicketDetail,
  SupportTicketSummary,
} from '@/types/help'

/** @deprecated Use `SupportTicketSummary` from `@/types/help` */
export type SupportRequest = import('@/types/help').SupportTicketSummary

/** @deprecated Use `HelpCategorySummary` + articles */
export type HelpFaq = import('@/types/help').HelpArticle

export const STATUS_LABELS: Record<SupportRequestStatus, string> = {
  resolved: 'Resolved',
  in_progress: 'In Progress',
  not_resolved: 'Not Resolved',
  requires_action: 'Requires action',
}

export type RequestsTabFilter = 'all' | 'in_progress' | 'resolved'

export function parseRequestsTab(value: string | null): RequestsTabFilter {
  if (value === 'in_progress' || value === 'resolved') return value
  return 'all'
}

export const OTHER_CONTACT_WAYS = [
  {
    label: 'Live chat',
    sub: 'Avg. reply in 5 mins',
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
  },
  {
    label: 'Email',
    sub: 'support@dang.app',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
  },
  {
    label: 'Help articles',
    sub: 'Browse help centre',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    href: '/help',
  },
] as const