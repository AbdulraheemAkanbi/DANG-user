'use client'

import * as React from 'react'
import { usePathname } from 'next/navigation'

import { MessagesShell } from '@/components/chat/messages-shell'

function chatShellActiveKey(pathname: string): string | undefined {
  if (pathname === '/chat' || pathname === '/chat/') return undefined
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] !== 'chat' || !parts[1]) return undefined
  const head = parts[1]
  if (head === 'calls' || head === 'settings' || head === 'call') return undefined
  if (parts[2] === 'info') return head
  if (parts.length === 2) return head
  return undefined
}

function usesChatInboxShell(pathname: string): boolean {
  if (pathname === '/chat' || pathname === '/chat/') return true
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] !== 'chat' || !parts[1]) return false
  if (['calls', 'settings', 'call'].includes(parts[1])) return false
  if (parts[2] === 'info') return false
  return parts.length === 2
}

export function ChatPersonalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const inShell = usesChatInboxShell(pathname)
  const activeKey = chatShellActiveKey(pathname)

  if (!inShell) {
    return <>{children}</>
  }

  return (
    <MessagesShell tab="personal" activeKey={activeKey}>
      {children}
    </MessagesShell>
  )
}