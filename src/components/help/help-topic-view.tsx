'use client'

import * as React from 'react'
import Link from 'next/link'
import { BookOpen, Search, SearchX } from 'lucide-react'

import { useHelpCategoryQuery } from '@/app/(app)/help/api-requests'
import { HelpContactCta } from '@/components/help/help-contact-cta'
import { HelpFaqAccordion } from '@/components/help/help-faq-accordion'
import { HelpTopicHeader } from '@/components/help/help-topic-header'
import { HelpTopicPageSkeleton } from '@/components/ui/content-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'

export function HelpTopicView({ categoryId }: { categoryId: string }) {
  const categoryQuery = useHelpCategoryQuery(categoryId)
  const [query, setQuery] = React.useState('')

  const category = categoryQuery.data
  const searchActive = query.trim().length > 0
  const faqs = React.useMemo(() => {
    if (!category) return []
    const q = query.trim().toLowerCase()
    if (!q) return category.articles
    return category.articles.filter(
      (f) =>
        f.question.toLowerCase().includes(q)
        || f.answer.toLowerCase().includes(q),
    )
  }, [category, query])

  if (categoryQuery.isPending) {
    return <HelpTopicPageSkeleton />
  }

  if (categoryQuery.isError || !category) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10 text-center">
        <p className="text-sm text-neutral-secondary">
          We could not load this topic. It may have been moved or removed.
        </p>
        <Button variant="brand" className="mt-4" asChild>
          <Link href="/help">Back to Help Centre</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full pb-10 pt-2">
      <HelpTopicHeader category={category} />
      <div className="relative mt-6">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-placeholder" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FAQs..."
          className="w-full rounded-full border border-neutral-border bg-neutral-white py-3 pl-12 pr-4 text-sm outline-none focus:border-primary-400"
        />
      </div>
      <div className="mt-6">
        {faqs.length > 0 ? (
          <HelpFaqAccordion faqs={faqs} />
        ) : (
          <EmptyState
            compact
            className="rounded-2xl border border-neutral-border bg-neutral-white"
            icon={searchActive ? SearchX : BookOpen}
            title={
              searchActive
                ? 'No articles match your search'
                : 'No articles in this topic yet'
            }
            description={
              searchActive
                ? 'Try different keywords or clear the search box to see all FAQs in this topic.'
                : 'We’re still adding help articles here. Contact support if you need help now.'
            }
            actions={
              searchActive ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery('')}
                >
                  Clear search
                </Button>
              ) : undefined
            }
          />
        )}
      </div>
      <HelpContactCta categoryId={categoryId} />
    </div>
  )
}