import * as React from 'react'
import Link from 'next/link'
import { ChevronRight, MessageSquare } from 'lucide-react'

import { HelpStatusBadge } from '@/components/help/help-status-badge'
import type { SupportTicketSummary } from '@/types/help'

export const HelpRequestRow = React.memo(function HelpRequestRow({
  request,
}: {
  request: SupportTicketSummary
}) {
  return (
    <Link
      href={`/help/requests/${request.id}`}
      className="flex items-center gap-4 rounded-2xl border border-neutral-border bg-neutral-white px-4 py-4 transition-colors hover:bg-neutral-surface/30"
    >
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <MessageSquare className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-neutral-placeholder">
          {request.ticketId}
        </span>
        <span className="block font-semibold text-neutral-black">
          {request.subject}
        </span>
        <span className="mt-0.5 block text-xs text-neutral-secondary">
          {request.relativeTime} · {request.category}
        </span>
      </span>
      <HelpStatusBadge status={request.status} className="hidden sm:inline-flex" />
      <ChevronRight className="size-5 shrink-0 text-neutral-placeholder" />
    </Link>
  )
})