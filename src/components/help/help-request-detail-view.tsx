'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Calendar,
  ChevronLeft,
  Clock,
  CreditCard,
  Download,
} from 'lucide-react'

import {
  fetchSupportAttachmentUrl,
  useHelpCategoriesQuery,
  useSupportTicketMessageMutation,
  useSupportTicketQuery,
} from '@/app/(app)/help/api-requests'
import { HelpBreadcrumbs } from '@/components/help/help-breadcrumbs'
import { HelpStatusBadge } from '@/components/help/help-status-badge'
import { HelpSupportConversation } from '@/components/help/help-support-conversation'
import { Button } from '@/components/ui/button'
import { mutationOnError, toastApiError } from '@/lib/api-error'
import {
  helpCategoryIcon,
  helpCategoryIconStyles,
} from '@/lib/help/category-icon'
import { HelpTicketDetailSkeleton } from '@/components/ui/content-skeleton'
import { useRequest } from '@/hooks/use-request'

export function HelpRequestDetailView({ ticketId }: { ticketId: string }) {
  const request = useRequest()
  const ticketQuery = useSupportTicketQuery(ticketId)
  const categoriesQuery = useHelpCategoriesQuery()
  const sendMessage = useSupportTicketMessageMutation()

  const ticket = ticketQuery.data
  const category = categoriesQuery.data?.find(
    (c) => c.id === ticket?.categoryId,
  )
  const Icon = helpCategoryIcon(category?.icon ?? 'help-circle')
  const visual = helpCategoryIconStyles(category?.color ?? '#817CE6')
  const resolved = ticket?.status === 'resolved'
  const messages = ticket?.messages ?? []

  const submittedText = React.useMemo(() => {
    if (!ticket) return ''
    const firstUser = messages.find((m) => m.from === 'user')?.text?.trim()
    return firstUser || ticket.body?.trim() || ''
  }, [ticket, messages])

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

  const mainColumnRef = React.useRef<HTMLDivElement>(null)
  const [conversationColumnHeight, setConversationColumnHeight] =
    React.useState<number>()

  React.useLayoutEffect(() => {
    const el = mainColumnRef.current
    if (!el) return

    const sync = () => {
      setConversationColumnHeight(el.getBoundingClientRect().height)
    }

    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ticket?.id, submittedText, ticket?.attachments?.length])

  if (ticketQuery.isPending) {
    return <HelpTicketDetailSkeleton />
  }

  if (!ticket) {
    return <RequestNotFound />
  }

  return (
    <div className="mx-auto w-full px-1 pb-10 pt-2">
      <HelpBreadcrumbs
        items={[
          { label: 'Help & Support', href: '/help' },
          { label: 'My Requests', href: '/help/requests' },
          { label: 'Request Details' },
        ]}
        className="mb-4"
      />
      <div className="flex items-center gap-3">
        <Link
          href="/help/requests"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <span>
          <span className="block text-xl font-bold">Request details</span>
          <span className="text-xs text-neutral-secondary">
            {ticket.ticketId} · Opened {ticket.submittedAt}
          </span>
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
        <div ref={mainColumnRef} className="min-h-0 space-y-6">
          <article className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="inline-flex size-12 items-center justify-center rounded-2xl"
                  style={visual.style}
                >
                  <Icon className="size-6" />
                </span>
                <div>
                  <h2 className="text-lg font-bold">{ticket.subject}</h2>
                  <HelpStatusBadge status={ticket.status} className="mt-2" />
                </div>
              </div>
            </div>
            <p className="mt-4 text-sm text-neutral-secondary">{ticket.body}</p>
            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              <Meta
                label="Category"
                value={ticket.category}
                icon={CreditCard}
              />
              <Meta
                label="Submitted on"
                value={`${ticket.submittedAt} - ${ticket.submittedTime}`}
                icon={Calendar}
              />
              <Meta
                label="Last updated"
                value={ticket.lastUpdated}
                icon={Clock}
              />
            </dl>
          </article>

          {submittedText ? (
            <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
              <h3 className="font-bold">What you submitted</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
                {submittedText}
              </p>
            </section>
          ) : null}

          {ticket.attachments?.length ? (
            <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
              <h3 className="font-bold">Attachments</h3>
              <ul className="mt-3 space-y-2">
                {ticket.attachments.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-neutral-border px-4 py-3"
                  >
                    <span className="text-sm font-medium">{a.name}</span>
                    <span className="flex items-center gap-2 text-xs text-neutral-secondary">
                      {a.size}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const url = await fetchSupportAttachmentUrl(
                              request,
                              a.id,
                            )
                            window.open(url, '_blank', 'noopener,noreferrer')
                          } catch (err) {
                            toastApiError(err, 'Could not open attachment')
                          }
                        }}
                        className="inline-flex size-8 items-center justify-center rounded-full hover:bg-neutral-surface"
                        aria-label="Download"
                      >
                        <Download className="size-4" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <Button variant="outline" className="w-full sm:hidden" asChild>
            <Link href={`/help/requests/${ticket.id}/chat`}>
              Open conversation
            </Link>
          </Button>
        </div>

        <div
          className="hidden w-full max-w-[440px] shrink-0 lg:flex lg:min-h-0 lg:w-[440px] lg:flex-col lg:overflow-hidden"
          style={
            conversationColumnHeight
              ? { height: conversationColumnHeight }
              : undefined
          }
        >
          <h3 className="mb-3 shrink-0 text-sm font-bold text-neutral-secondary">
            Conversation with Support Team
          </h3>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <HelpSupportConversation
              fillHeight
              className="min-h-0"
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
    </div>
  )
}

function RequestNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10 text-center">
      <p className="text-sm text-neutral-secondary">Request not found.</p>
      <Button variant="brand" className="mt-4" asChild>
        <Link href="/help/requests">Back to requests</Link>
      </Button>
    </div>
  )
}

function Meta({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="rounded-xl border border-neutral-border bg-neutral-surface/50 px-3 py-3">
      <dt className="flex items-center gap-1.5 text-xs text-neutral-secondary">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  )
}