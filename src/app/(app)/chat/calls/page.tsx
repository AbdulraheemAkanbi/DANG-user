'use client'

import { Suspense } from 'react'

import { CallsView } from '@/components/chat/calls-view'

export default function ChatCallsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      }
    >
      <CallsView />
    </Suspense>
  )
}