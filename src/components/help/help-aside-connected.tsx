'use client'

import * as React from 'react'
import { usePathname } from 'next/navigation'

import {
  HelpContactAside,
  HelpMyRequestsCard,
  HelpTopicsAside,
} from '@/components/help/help-aside-panels'

export function HelpAsideConnected() {
  const pathname = usePathname()

  const topicMatch = pathname.match(/^\/help\/topics\/([^/]+)/)
  const activeCategoryId = topicMatch?.[1]
  const isContact = pathname.startsWith('/help/contact')

  if (isContact) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col overflow-y-auto py-4 xl:flex">
        <HelpContactAside />
      </aside>
    )
  }

  if (activeCategoryId) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col overflow-y-auto py-4 xl:flex">
        <HelpTopicsAside activeCategoryId={activeCategoryId} />
        <HelpMyRequestsCard />
      </aside>
    )
  }

  return null
}