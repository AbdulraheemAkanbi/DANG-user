'use client'

import * as React from 'react'
import { usePathname } from 'next/navigation'

import { ChatRightPanels } from '@/components/chat/chat-right-panels'
import { MessagesShell } from '@/components/chat/messages-shell'

function circleThreadKey(pathname: string): string | undefined {
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] !== 'circles' || parts.length !== 2) return undefined
  if (parts[1] === 'new') return undefined
  return parts[1]
}

function isCircleThreadInbox(pathname: string): boolean {
  return circleThreadKey(pathname) !== undefined
}

export function ChatCirclesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const inShell = isCircleThreadInbox(pathname)
  const activeKey = circleThreadKey(pathname)

  if (!inShell) {
    return <>{children}</>
  }

  return (
    <MessagesShell
      tab="group"
      activeKey={activeKey}
      rightSlot={<ChatRightPanels />}
    >
      {children}
    </MessagesShell>
  )
}