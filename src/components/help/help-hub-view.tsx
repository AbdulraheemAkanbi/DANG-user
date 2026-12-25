'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronRight, Headphones, Search } from 'lucide-react'

import {
  useHelpCategoriesQuery,
  useHelpSearchQuery,
  useSupportReplyTimeQuery,
  useSupportTicketsPreviewQuery,
} from '@/app/(app)/help/api-requests'
import { HelpStatusBadge } from '@/components/help/help-status-badge'
import {
  HelpHubCategoriesSkeleton,
  HelpHubRecentRequestsSkeleton,
} from '@/components/ui/content-skeleton'
import { Button } from '@/components/ui/button'
import {
  helpCategoryIcon,
  helpCategoryIconStyles,
} from '@/lib/help/category-icon'
import { cn } from '@/lib/utils'

export function HelpHubView() {
  const router = useRouter()
  const categoriesQuery = useHelpCategoriesQuery()
  const ticketsQuery = useSupportTicketsPreviewQuery(2)
  const replyTime = useSupportReplyTimeQuery()
  const [searchInput, setSearchInput] = React.useState('')
  const [searchQuery, setSearchQuery] = React.useState('')
  const searchResults = useHelpSearchQuery(searchQuery, 1, 8)

  const categories = categoriesQuery.data ?? []
  const recent = ticketsQuery.data ?? []

  const runSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    const q = searchInput.trim()
    setSearchQuery(q)
    if (q.length >= 2) return
    if (q) setSearchQuery(q)
  }

  return (
    <div className="w-full pt-2">
      <section className="flex items-center justify-between gap-4 rounded-[24px] bg-[linear-gradient(90deg,#EEEBFF_0%,#FFFFFF_100%)] p-4 md:px-10 md:py-8">
        <div className="relative z-10 min-w-0 flex-1 min-[800px]:max-w-[50%]">
          <h1 className="flex items-center gap-3 font-serif text-3xl font-bold text-neutral-black sm:text-4xl">
            <span
              className="hidden size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-500 min-[800px]:inline-flex"
              aria-hidden
            >
              <Headphones className="size-6" strokeWidth={1.75} />
            </span>
            <span className="min-w-0">Help & Support</span>
          </h1>
          <p className="mt-2 text-sm text-neutral-secondary sm:text-base">
            Find answers, get support, and manage your requests.
          </p>
          <form className="relative mt-6" onSubmit={runSearch}>
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-placeholder" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search help topics or ask a question..."
              className="w-full rounded-md border border-neutral-border bg-white py-3.5 pl-12 pr-4 text-sm shadow-sm outline-none focus:border-primary-400"
            />
          </form>
          {replyTime.data?.label ? (
            <p className="mt-3 text-xs text-neutral-secondary">
              {replyTime.data.label}
            </p>
          ) : null}
        </div>
        <Headphones
          className="hidden size-24 shrink-0 text-primary-200/80 min-[800px]:block sm:size-32"
          strokeWidth={1}
          aria-hidden
        />
      </section>

      {searchQuery.length >= 2 ? (
        <section className="mt-8">
          <h2 className="text-lg font-bold text-neutral-black">Search results</h2>
          {searchResults.isPending ? (
            <ul className="mt-4 space-y-2">
              {[0, 1, 2].map((i) => (
                <li
                  key={`help-search-sk-${i}`}
                  className="h-16 animate-pulse rounded-xl bg-neutral-surface"
                />
              ))}
            </ul>
          ) : null}
          <ul className="mt-4 space-y-2">
            {(searchResults.data?.articles ?? []).map((article) => (
              <li key={article.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (article.categoryId) {
                      router.push(
                        `/help/topics/${article.categoryId}#${article.id}`,
                      )
                    }
                  }}
                  className="w-full rounded-xl border border-neutral-border bg-white px-4 py-3 text-left text-sm hover:bg-neutral-surface/50"
                >
                  <span className="font-semibold text-neutral-black">
                    {article.question}
                  </span>
                  {article.answer ? (
                    <span className="mt-1 line-clamp-2 block text-neutral-secondary">
                      {article.answer}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
          {!searchResults.isPending
          && (searchResults.data?.articles.length ?? 0) === 0 ? (
            <p className="mt-3 text-sm text-neutral-secondary">
              No articles found. Try different words or{' '}
              <Link href="/help/contact" className="font-semibold text-primary-600">
                contact support
              </Link>
              .
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-lg font-bold text-neutral-black">
          Popular Help Topics
        </h2>
        {categoriesQuery.isPending ? (
          <HelpHubCategoriesSkeleton />
        ) : (
        <ul className="mt-3 grid gap-2 sm:mt-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3 lg:gap-4">
          {categories.map((topic) => {
            const Icon = helpCategoryIcon(topic.icon)
            const visual = helpCategoryIconStyles(topic.color)
            return (
              <li key={topic.id}>
                <Link
                  href={`/help/topics/${topic.id}`}
                  className="flex h-full flex-col rounded-[20px] border border-neutral-border bg-neutral-white p-5 transition-shadow hover:shadow-md"
                >
                  <span
                    className="inline-flex size-11 items-center justify-center rounded-xl"
                    style={visual.style}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="mt-3 font-bold text-neutral-black">
                    {topic.name}
                  </span>
                  <span className="mt-1 flex-1 text-sm text-neutral-secondary">
                    {topic.description}
                  </span>
                  <span className="mt-3 text-sm font-semibold text-primary-600">
                    {topic.questionCount > 0
                      ? `${topic.questionCount} articles →`
                      : 'View articles →'}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        )}
        {!categoriesQuery.isPending && categories.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-secondary">
            Help articles are being updated. Check back soon or contact support.
          </p>
        ) : null}
      </section>

      <section className="mt-10 flex flex-col gap-4 md:flex-row">
        <div className="w-full rounded-[20px] border border-neutral-border bg-neutral-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-neutral-black">Your recent requests</h2>
            <Link
              href="/help/requests"
              className="text-sm font-semibold text-primary-600"
            >
              View all
            </Link>
          </div>
          {ticketsQuery.isPending ? (
            <HelpHubRecentRequestsSkeleton />
          ) : (
          <ul className="mt-4 space-y-3">
            {recent.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/help/requests/${r.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl px-1 py-1 hover:bg-neutral-surface/40"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {r.subject}
                    </span>
                    <span className="text-xs text-neutral-secondary">
                      {r.ticketId}
                    </span>
                  </span>
                  <HelpStatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
          )}
          {!ticketsQuery.isPending && recent.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-secondary">
              No support requests yet.
            </p>
          ) : null}
        </div>
        <div className="flex h-fit w-full items-center justify-between gap-3 rounded-[20px] bg-[#3D2D6E] p-6 text-white">
          <div className="flex h-14 w-14 items-center justify-center self-center rounded-lg bg-white">
            <Headphones className="h-5 w-5 w-5 text-[#6B5BE6] opacity-90" />
          </div>
          <div>
            <p className="text-base font-bold">Need more help?</p>
            <p className="text-sm text-white/80">
              Our support team is ready to help you 24/7.
            </p>
          </div>
          <Button
            variant="outline"
            className={cn(
              'mt-4 w-fit border-white/30 bg-white text-[#6B5BE6] hover:bg-neutral-surface',
            )}
            asChild
          >
            <Link href="/help/contact">
              Contact Support <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}