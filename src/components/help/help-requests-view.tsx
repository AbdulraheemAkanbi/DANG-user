'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  FileText,
  Inbox,
  Plus,
  Search,
} from 'lucide-react'

import {
  useSupportTicketCountsQuery,
  useSupportTicketsQuery,
} from '@/app/(app)/help/api-requests'
import { HelpBreadcrumbs } from '@/components/help/help-breadcrumbs'
import { HelpRequestRow } from '@/components/help/help-request-row'
import {
  HelpRequestsKpiSkeleton,
  HelpRequestsListSkeleton,
} from '@/components/ui/content-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { PagePagination } from '@/components/ui/page-pagination'
import { Button } from '@/components/ui/button'
import { parseRequestsTab, type RequestsTabFilter } from '@/lib/help-data'
import {
  helpRequestsKpiGrid,
  helpRequestsSearchField,
  helpRequestsTabsToolbar,
  profileBusinessHeaderCtaInline,
  profileBusinessHeaderCtaStacked,
} from '@/lib/layout-breakpoints'
import { cn } from '@/lib/utils'

const TABS: { id: RequestsTabFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'resolved', label: 'Resolved' },
]

const DEFAULT_PAGE_SIZE = 20

function parsePage(value: string | null): number {
  const n = Number(value)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1
}

export function HelpRequestsView() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tab = parseRequestsTab(searchParams.get('tab'))
  const page = parsePage(searchParams.get('page'))
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [query, setQuery] = React.useState('')
  const [debouncedQuery, setDebouncedQuery] = React.useState('')

  React.useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query), 300)
    return () => window.clearTimeout(id)
  }, [query])

  React.useEffect(() => {
    setQuery('')
    setDebouncedQuery('')
  }, [tab])

  const countsQuery = useSupportTicketCountsQuery()
  const ticketsQuery = useSupportTicketsQuery(
    tab,
    debouncedQuery,
    page,
    pageSize,
  )
  const counts = countsQuery.data
  const pageData = ticketsQuery.data
  const list = pageData?.items ?? []
  const totalPages = pageData?.totalPages ?? 1

  const countsLoading = countsQuery.isPending
  const listLoading = ticketsQuery.isPending || ticketsQuery.isFetching

  const pushParams = React.useCallback(
    (next: { tab?: RequestsTabFilter; page?: number }) => {
      const params = new URLSearchParams(searchParams.toString())
      const nextTab = next.tab ?? tab
      if (nextTab === 'all') params.delete('tab')
      else params.set('tab', nextTab)
      const nextPage = next.page ?? page
      if (nextPage <= 1) params.delete('page')
      else params.set('page', String(nextPage))
      const q = params.toString()
      router.push(q ? `/help/requests?${q}` : '/help/requests')
    },
    [router, searchParams, tab, page],
  )

  const setTab = (id: RequestsTabFilter) => {
    pushParams({ tab: id, page: 1 })
  }

  const setPage = (nextPage: number) => {
    pushParams({ page: nextPage })
  }

  const tabCount = (id: RequestsTabFilter) => {
    if (countsLoading) return '…'
    if (!counts) return '0'
    if (id === 'all') return counts.total
    if (id === 'resolved') return counts.resolved
    return counts.inProgress
  }

  const summary = counts ?? { total: 0, inProgress: 0, resolved: 0, open: 0 }

  const emptyTitle =
    debouncedQuery.trim()
      ? 'No matching requests'
      : tab === 'resolved'
        ? 'No resolved requests yet'
        : tab === 'in_progress'
          ? 'Nothing in progress'
          : 'No support requests yet'

  const emptyDescription =
    debouncedQuery.trim()
      ? 'Try another search term or clear the box to see all requests.'
      : 'When you contact support, your tickets will show up here so you can track replies.'

  return (
    <div className="w-full pb-10 pt-2">
      <HelpBreadcrumbs
        items={[
          { label: 'Help & Support', href: '/help' },
          { label: 'My Requests' },
        ]}
        className="mb-4"
      />
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/help"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">My Requests</h1>
            <p className="mt-1 text-sm text-neutral-secondary">
              Track and manage all your support requests.
            </p>
          </div>
        </div>
        <Button
          variant="brand"
          className={cn('h-10 shrink-0 rounded-full px-4', profileBusinessHeaderCtaInline)}
          asChild
        >
          <Link href="/help/contact">
            <Plus className="size-4" />
            New Request
          </Link>
        </Button>
      </div>

      <div className={profileBusinessHeaderCtaStacked}>
        <Button variant="brand" className="h-11 w-full rounded-full" asChild>
          <Link href="/help/contact">
            <Plus className="size-4" />
            New Request
          </Link>
        </Button>
      </div>

      <ul className={cn('mt-6', helpRequestsKpiGrid)}>
        {countsLoading ? (
          <HelpRequestsKpiSkeleton />
        ) : (
          <>
            <KpiCard
              label="Total requests"
              value={summary.total}
              icon={FileText}
              tone="violet"
            />
            <KpiCard
              label="In progress"
              value={summary.inProgress}
              icon={Clock}
              tone="orange"
            />
            <KpiCard
              label="Resolved"
              value={summary.resolved}
              icon={CheckCircle2}
              tone="emerald"
            />
          </>
        )}
      </ul>

      <div className={cn('mt-8', helpRequestsTabsToolbar)}>
        <div
          role="tablist"
          className="flex gap-6 border-b border-neutral-border"
        >
          {TABS.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={cn(
                  'relative pb-3 text-sm font-medium',
                  active
                    ? 'font-bold text-primary-600'
                    : 'text-neutral-secondary',
                )}
              >
                {t.label} ({tabCount(t.id)})
                {active ? (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary-500" />
                ) : null}
              </button>
            )
          })}
        </div>
        <div className={helpRequestsSearchField}>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              if (page > 1) pushParams({ page: 1 })
            }}
            placeholder="Search requests..."
            className="w-full rounded-full border border-neutral-border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary-400"
          />
        </div>
      </div>

      {listLoading ? (
        <HelpRequestsListSkeleton rows={4} />
      ) : list.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Inbox}
          title={emptyTitle}
          description={emptyDescription}
          actions={
            <Button variant="brand" asChild>
              <Link href="/help/contact">Contact support</Link>
            </Button>
          }
        />
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {list.map((r) => (
              <li key={r.id}>
                <HelpRequestRow request={r} />
              </li>
            ))}
          </ul>
          <footer className="mt-6 border-t border-neutral-border pt-4">
            <PagePagination
              page={pageData?.page ?? page}
              pageSize={pageData?.pageSize ?? pageSize}
              totalPages={totalPages}
              disabled={ticketsQuery.isFetching}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size)
                pushParams({ page: 1 })
              }}
            />
          </footer>
        </>
      )}
    </div>
  )
}

function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string }>
  tone: 'violet' | 'orange' | 'emerald'
}) {
  const bg = {
    violet: 'bg-violet-100 text-violet-600',
    orange: 'bg-orange-100 text-orange-600',
    emerald: 'bg-emerald-100 text-emerald-600',
  }[tone]
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-white px-4 py-4">
      <span
        className={cn(
          'inline-flex size-11 items-center justify-center rounded-xl',
          bg,
        )}
      >
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block text-xs text-neutral-secondary">{label}</span>
        <span className="text-xl font-bold">{value}</span>
      </span>
    </li>
  )
}