'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, CloudUpload, Send, X } from 'lucide-react'

import {
  useCreateSupportTicketMutation,
  useHelpCategoriesQuery,
} from '@/app/(app)/help/api-requests'
import { HelpContactAside } from '@/components/help/help-aside-panels'
import { HelpBreadcrumbs } from '@/components/help/help-breadcrumbs'
import {
  helpContactFormColumn,
  helpContactMobileAside,
} from '@/lib/layout-breakpoints'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { mutationOnError } from '@/lib/api-error'
import { uploadSupportAttachment } from '@/lib/uploads/upload-member-file'
import { useRequest } from '@/hooks/use-request'

export function HelpContactView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const request = useRequest()
  const categoriesQuery = useHelpCategoriesQuery()
  const createTicket = useCreateSupportTicketMutation()

  const categories = categoriesQuery.data ?? []
  const presetCategory = searchParams.get('category') ?? ''

  const [categoryId, setCategoryId] = React.useState('')
  const [subject, setSubject] = React.useState('')
  const [body, setBody] = React.useState('')
  const [files, setFiles] = React.useState<File[]>([])
  const [uploading, setUploading] = React.useState(false)

  React.useEffect(() => {
    if (presetCategory && categories.some((c) => c.id === presetCategory)) {
      setCategoryId(presetCategory)
    } else if (!categoryId && categories[0]?.id) {
      setCategoryId(categories[0].id)
    }
  }, [categories, presetCategory, categoryId])

  const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    if (!picked.length) return
    setFiles((prev) => [...prev, ...picked].slice(0, 5))
    e.target.value = ''
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const message = body.trim()
    if (!message) return

    try {
      setUploading(true)
      const attachmentUploadIds: string[] = []
      for (const file of files) {
        const { uploadId } = await uploadSupportAttachment(request, file)
        attachmentUploadIds.push(uploadId)
      }
      const created = await createTicket.mutateAsync({
        body: message,
        subject: subject.trim() || undefined,
        categoryId: categoryId || undefined,
        attachmentUploadIds,
        source: 'HELP_CENTRE',
      })
      const ref = created?.ticketId ?? ''
      const id = created?.id ?? ''
      const qs = new URLSearchParams()
      if (ref) qs.set('ref', ref)
      if (id) qs.set('id', id)
      router.push(
        qs.toString()
          ? `/help/contact/submitted?${qs.toString()}`
          : '/help/contact/submitted',
      )
    } catch (err) {
      mutationOnError('Could not send your request')(err)
    } finally {
      setUploading(false)
    }
  }

  const busy = uploading || createTicket.isPending

  return (
    <div className="w-full pb-10 pt-2">
      <HelpBreadcrumbs
        items={[
          { label: 'Help & Support', href: '/help' },
          { label: 'Contact Support' },
        ]}
        className="mb-4"
      />
      <div className="flex items-start gap-3">
        <Link
          href="/help"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Contact Support</h1>
          <p className="mt-1 text-sm text-neutral-secondary">
            We&apos;re here to help! Tell us what&apos;s going on and we&apos;ll
            get back to you as soon as possible.
          </p>
        </div>
      </div>

      <div className="mt-6 flex min-w-0 flex-col gap-4 min-[801px]:mt-8 min-[801px]:gap-5">
      <form
        onSubmit={onSubmit}
        className={cn(
          'space-y-4 rounded-[16px] border border-neutral-border bg-neutral-white p-3 sm:p-4',
          helpContactFormColumn,
        )}
      >
        <Field label="Category">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={categoriesQuery.isPending || categories.length === 0}
            className={helpContactFieldClass}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subject (Optional)">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={120}
            className={helpContactFieldClass}
          />
        </Field>
        <Field label="Tell us more">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, 5000))}
            rows={5}
            required
            className={cn(helpContactFieldClass, 'resize-none')}
          />
          <p className="mt-1 text-right text-xs text-neutral-placeholder">
            {body.length}/5000
          </p>
        </Field>
        <Field label="Attachments (Optional)">
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-border bg-neutral-surface/40 px-3 py-6 text-center">
            <CloudUpload className="size-7 text-neutral-placeholder" />
            <p className="mt-1.5 text-sm text-neutral-secondary">
              Upload a screenshot or file (PNG, JPG or PDF — up to 10MB)
            </p>
            <input
              id="support-files"
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              multiple
              className="sr-only"
              onChange={onPickFiles}
            />
            <Button type="button" variant="outline" className="mt-2" size="sm" asChild>
              <label htmlFor="support-files" className="cursor-pointer">
                Browse
              </label>
            </Button>
          </div>
          {files.length > 0 ? (
            <ul className="mt-2 space-y-1.5">
              {files.map((file) => (
                <li
                  key={`${file.name}-${file.size}`}
                  className="flex items-center justify-between rounded-lg border border-neutral-border px-3 py-2 text-sm"
                >
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFiles((prev) => prev.filter((f) => f !== file))
                    }
                    className="text-neutral-secondary hover:text-neutral-black"
                    aria-label="Remove file"
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </Field>
        <Button
          type="submit"
          variant="brand"
          className="mt-0.5 h-11 w-full"
          disabled={busy || !body.trim()}
        >
          <Send className="size-4" />
          {busy ? 'Sending…' : 'Send request'}
        </Button>
      </form>

      <div className={helpContactMobileAside}>
        <HelpContactAside />
      </div>
      </div>
    </div>
  )
}

const helpContactFieldClass =
  'w-full rounded-xl border border-neutral-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-400'

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-neutral-black">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}