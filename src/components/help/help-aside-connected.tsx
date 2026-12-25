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
      <aside className="flex w-full min-w-0 max-w-full flex-col py-0 min-[801px]:w-[340px] min-[801px]:max-w-[340px] min-[801px]:pt-1">
        <HelpContactAside />
      </aside>
    )
  }

  if (activeCategoryId) {
    return (
      <aside className="flex w-full flex-col py-4">
        <HelpTopicsAside activeCategoryId={activeCategoryId} />
        <HelpMyRequestsCard />
      </aside>
    )
  }

  return null
}