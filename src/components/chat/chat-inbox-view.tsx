'use client'

import Link from 'next/link'
import { MessageCircle, Pencil } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function ChatInboxView() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary-100 text-primary-600">
        <MessageCircle className="size-8" strokeWidth={1.5} />
      </span>
      <h2 className="mt-5 text-lg font-bold text-neutral-black">
        Your messages live here
      </h2>
      <p className="mt-2 max-w-sm text-sm text-neutral-secondary">
        Send private messages to people in your community. Pick a conversation
        on the left or start a new one.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button asChild variant="outline" className="rounded-full font-bold">
          <Link href="/sisters-near-you/search">Find people</Link>
        </Button>
        <Button asChild variant="brand" className="rounded-full font-bold">
          <Link href="/sisters-near-you/search">
            <Pencil className="mr-1.5 size-4" />
            Start a chat
          </Link>
        </Button>
      </div>
    </div>
  )
}