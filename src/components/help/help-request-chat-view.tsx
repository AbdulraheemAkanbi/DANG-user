'use client'

import * as React from 'react'
import Link from 'next/link'
import { Calendar, ChevronLeft, Clock, CreditCard } from 'lucide-react'

import {
  fetchSupportAttachmentUrl,
  useSupportTicketMessageMutation,
  useSupportTicketQuery,
} from '@/app/(app)/help/api-requests'
import { HelpBreadcrumbs } from '@/components/help/help-breadcrumbs'
import { HelpStatusBadge } from '@/components/help/help-status-badge'
import { HelpSupportConversation } from '@/components/help/help-support-conversation'
import { HelpTicketDetailSkeleton } from '@/components/ui/content-skeleton'
import { Button } from '@/components/ui/button'
import { mutationOnError, toastApiError } from '@/lib/api-error'
import { useRequest } from '@/hooks/use-request'

export function HelpRequestChatView({ ticketId }: { ticketId: string }) {
  const request = useRequest()
  const ticketQuery = useSupportTicketQuery(ticketId)
  const sendMessage = useSupportTicketMessageMutation()
  const ticket = ticketQuery.data
  const resolved = ticket?.status === 'resolved'
  const messages = ticket?.messages ?? []

  const onSend = (body: string) => {
    sendMessage.mutate(
      { ticketId, body },
      { onError: mutationOnError('Could not send message') },
    )
  }

  const onReopen = () => {
    sendMessage.mutate(
      { ticketId, body: 'I still need help with this issue.' },
      { onError: mutationOnError('Could not send message') },
    )
  }

  const onOpenAttachment = React.useCallback(
    async (attachmentId: string) => {
      try {
        const url = await fetchSupportAttachmentUrl(request, attachmentId)
        window.open(url, '_blank', 'noopener,noreferrer')
      } catch (err) {
        toastApiError(err, 'Could not open attachment')
      }
    },
    [request],
  )

  if (ticketQuery.isPending) {
    return <HelpTicketDetailSkeleton />
  }

  if (!ticket) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10 text-center">
        <p className="text-sm text-neutral-secondary">Request not found.</p>
        <Button variant="brand" className="mt-4" asChild>
          <Link href="/help/requests">Back to requests</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full px-1 pb-10 pt-2">
      <HelpBreadcrumbs
        items={[
          { label: 'Help & Support', href: '/help' },
          { label: 'My Requests', href: '/help/requests' },
          { label: 'Support Team' },
        ]}
        className="mb-4"
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-placeholder">
              {ticket.ticketId}
            </span>
            <HelpStatusBadge status={ticket.status} />
          </div>
          <h2 className="mt-3 font-bold">{ticket.subject}</h2>
          <p className="mt-2 text-sm text-neutral-secondary">{ticket.body}</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2 text-neutral-secondary">
              <CreditCard className="size-4" />
              {ticket.category}
            </li>
            <li className="flex items-center gap-2 text-neutral-secondary">
              <Calendar className="size-4" />
              {ticket.submittedAt} · {ticket.submittedTime}
            </li>
            <li className="flex items-center gap-2 text-neutral-secondary">
              <Clock className="size-4" />
              Last updated {ticket.lastUpdated}
            </li>
          </ul>
          <Button variant="outline" className="mt-6 w-full" asChild>
            <Link href={`/help/requests/${ticket.id}`}>View request details</Link>
          </Button>
          <Link
            href="/help/requests"
            className="mt-3 flex items-center gap-1 text-sm font-medium text-primary-600"
          >
            <ChevronLeft className="size-4" />
            Back to requests
          </Link>
        </aside>
        <div>
          <HelpSupportConversation
            messages={messages}
            resolved={resolved}
            onSend={onSend}
            onReopen={resolved ? onReopen : undefined}
            onOpenAttachment={onOpenAttachment}
            sending={sendMessage.isPending}
          />
        </div>
      </div>
    </div>
  )
}