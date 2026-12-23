'use client'

import * as React from 'react'
import Link from 'next/link'
import { Check, Copy } from 'lucide-react'

import { HelpBreadcrumbs } from '@/components/help/help-breadcrumbs'
import { Button } from '@/components/ui/button'

const STEPS = [
  "We'll review your request",
  'Our team will respond via email and in-app',
  'You can track your request in "My Requests"',
]

export function HelpSubmittedView({
  reference,
  ticketId,
}: {
  reference?: string
  ticketId?: string
}) {
  const displayRef = reference?.trim() || '—'
  const [copied, setCopied] = React.useState(false)

  const copyRef = async () => {
    if (!reference?.trim()) return
    try {
      await navigator.clipboard.writeText(reference)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* noop */
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-10 pt-2 sm:px-6">
      <HelpBreadcrumbs
        items={[
          { label: 'Help & Support', href: '/help' },
          { label: 'Contact Support', href: '/help/contact' },
          { label: 'Submitted' },
        ]}
        className="mb-6"
      />
      <article className="rounded-[24px] border border-neutral-border bg-neutral-white px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-500 text-white">
          <Check className="size-8" strokeWidth={2.5} />
        </span>
        <h1 className="mt-6 text-2xl font-bold">Request Submitted!</h1>
        <p className="mt-2 text-sm text-neutral-secondary">
          Thank you for reaching out. We&apos;ve received your message and our
          team will get back to you soon.
        </p>
        <div className="mt-6 rounded-2xl bg-neutral-surface px-4 py-4 text-left">
          <p className="text-xs text-neutral-secondary">Reference Number</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-xl font-bold">{displayRef}</span>
            {reference ? (
              <button
                type="button"
                onClick={copyRef}
                className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-border hover:bg-neutral-white"
                aria-label="Copy reference"
              >
                <Copy className="size-4" />
              </button>
            ) : null}
          </div>
          {copied ? (
            <p className="mt-1 text-xs text-emerald-600">Copied!</p>
          ) : null}
        </div>
        <div className="mt-8 text-left">
          <p className="font-bold">What happens next?</p>
          <ol className="mt-3 space-y-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" className="flex-1" asChild>
            <Link href="/help">Back to Help Center</Link>
          </Button>
          <Button variant="brand" className="flex-1" asChild>
            <Link
              href={
                ticketId
                  ? `/help/requests/${ticketId}`
                  : '/help/requests'
              }
            >
              View my requests
            </Link>
          </Button>
        </div>
      </article>
    </div>
  )
}