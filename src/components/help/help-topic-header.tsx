import * as React from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

import { HelpBreadcrumbs } from '@/components/help/help-breadcrumbs'
import {
  helpCategoryIcon,
  helpCategoryIconStyles,
} from '@/lib/help/category-icon'
import type { HelpCategorySummary } from '@/types/help'

export const HelpTopicHeader = React.memo(function HelpTopicHeader({
  category,
  backHref = '/help',
}: {
  category: HelpCategorySummary
  backHref?: string
}) {
  const Icon = helpCategoryIcon(category.icon)
  const visual = helpCategoryIconStyles(category.color)

  return (
    <div className="pt-2">
      <HelpBreadcrumbs
        items={[
          { label: 'Help & Support', href: '/help' },
          { label: category.name },
        ]}
        className="mb-4"
      />
      <div className="flex items-start gap-3">
        <Link
          href={backHref}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <span
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl"
          style={visual.style}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0 pt-0.5">
          <h1 className="text-2xl font-bold text-neutral-black sm:text-[28px]">
            {category.name}
          </h1>
          <p className="mt-1 text-sm text-neutral-secondary">
            {category.description}
          </p>
        </div>
      </div>
    </div>
  )
})