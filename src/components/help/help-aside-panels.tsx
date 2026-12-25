'use client'

import * as React from 'react'
import Link from 'next/link'
import { ChevronRight, Headphones, MessageSquare } from 'lucide-react'

import {
  useHelpCategoriesQuery,
  useSupportReplyTimeQuery,
  useSupportTicketCountsQuery,
} from '@/app/(app)/help/api-requests'
import { OTHER_CONTACT_WAYS } from '@/lib/help-data'
import {
  helpCategoryIcon,
  helpCategoryIconStyles,
} from '@/lib/help/category-icon'
import { cn } from '@/lib/utils'

export const HelpTopicsAside = React.memo(function HelpTopicsAside({
  activeCategoryId,
}: {
  activeCategoryId?: string
}) {
  const categoriesQuery = useHelpCategoriesQuery()
  const categories = categoriesQuery.data ?? []

  return (
    <div className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-placeholder">
        Help topics
      </p>
      <ul className="mt-3 space-y-1">
        {categories.map((topic) => {
          const active = topic.id === activeCategoryId
          const Icon = helpCategoryIcon(topic.icon)
          const visual = helpCategoryIconStyles(topic.color)
          return (
            <li key={topic.id}>
              <Link
                href={`/help/topics/${topic.id}`}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-neutral-dark hover:bg-neutral-surface',
                )}
              >
                <span
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg"
                  style={visual.style}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate">{topic.name}</span>
                {active ? (
                  <ChevronRight className="size-4 shrink-0 text-primary-500" />
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
})

export const HelpMyRequestsCard = React.memo(function HelpMyRequestsCard() {
  const countsQuery = useSupportTicketCountsQuery()
  const open = countsQuery.data?.open ?? countsQuery.data?.inProgress ?? 0
  const resolved = countsQuery.data?.resolved ?? 0

  return (
    <Link
      href="/help/requests"
      className="mt-4 flex items-center gap-3 rounded-[20px] border border-neutral-border bg-neutral-white p-4 transition-colors hover:bg-neutral-surface/40"
    >
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <MessageSquare className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-neutral-black">
          My Requests
        </span>
        <span className="text-xs text-neutral-secondary">
          {countsQuery.isPending ? (
            <span className="inline-block h-3 w-28 animate-pulse rounded bg-neutral-surface" />
          ) : (
            `${open} open · ${resolved} resolved`
          )}
        </span>
      </span>
      <ChevronRight className="size-4 text-neutral-placeholder" />
    </Link>
  )
})

export const HelpContactAside = React.memo(function HelpContactAside() {
  const replyTime = useSupportReplyTimeQuery()

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div className="w-full min-w-0 rounded-[16px] border border-neutral-border bg-neutral-white p-3 sm:p-4">
        <p className="text-sm font-bold text-neutral-black">
          Other ways to reach us
        </p>
        <ul className="mt-2 space-y-0.5">
          {OTHER_CONTACT_WAYS.map((way) => {
            const inner = (
              <>
                <span
                  className={cn(
                    'inline-flex size-9 shrink-0 items-center justify-center rounded-lg',
                    way.iconBg,
                  )}
                >
                  <Headphones className={cn('size-3.5', way.iconColor)} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{way.label}</span>
                  <span className="text-xs text-neutral-secondary">
                    {way.label === 'Live chat' && replyTime.data
                      ? replyTime.data.label
                      : way.sub}
                  </span>
                </span>
                <ChevronRight className="size-4 text-neutral-placeholder" />
              </>
            )
            return (
              <li key={way.label}>
                {'href' in way && way.href ? (
                  <Link
                    href={way.href}
                    className="flex min-w-0 items-center gap-2.5 rounded-lg px-1 py-2 hover:bg-neutral-surface"
                  >
                    {inner}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="flex w-full min-w-0 items-center gap-2.5 rounded-lg px-1 py-2 text-left hover:bg-neutral-surface"
                  >
                    {inner}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="flex w-full min-w-0 gap-2.5 rounded-[16px] border border-emerald-200 bg-emerald-50/80 p-3 text-sm leading-snug text-emerald-900 sm:p-4">
        <span className="text-base" aria-hidden>
          ⏱
        </span>
        <p>
          {replyTime.data?.label
            ?? "We usually reply within 24 hours. You'll get updates by email and in-app."}
        </p>
      </div>
    </div>
  )
})