'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Bell,
  Download,
  ImageIcon,
  Layers,
  Trash2,
} from 'lucide-react'

import {
  useMemberSettingsQuery,
  useUpdateMemberSettingsMutation,
} from '@/app/(app)/settings/api-requests/member-settings'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const WALLPAPERS = [
  { id: 'default', className: 'bg-gradient-to-br from-primary-100 to-primary-200' },
  { id: 'blush', className: 'bg-gradient-to-br from-rose-100 to-pink-50' },
  { id: 'mint', className: 'bg-gradient-to-br from-emerald-100 to-teal-50' },
  { id: 'sun', className: 'bg-gradient-to-br from-amber-100 to-orange-50' },
  { id: 'sky', className: 'bg-gradient-to-br from-sky-100 to-blue-50' },
] as const

export function ChatSettingsView() {
  const settingsQuery = useMemberSettingsQuery()
  const update = useUpdateMemberSettingsMutation()
  const s = settingsQuery.data

  const [wallpaper, setWallpaper] =
    React.useState<(typeof WALLPAPERS)[number]['id']>('default')
  const [readReceipts, setReadReceipts] = React.useState(true)
  const [showOnline, setShowOnline] = React.useState(true)
  const [messageRequests, setMessageRequests] = React.useState(false)

  React.useEffect(() => {
    if (!s) return
    setReadReceipts(s.readReceipts)
    setShowOnline(s.showOnlineStatus ?? true)
  }, [s])

  const savePrivacy = () => {
    update.mutate({
      readReceipts,
      showOnlineStatus: showOnline,
    })
  }

  const wp = WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0]

  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <header className="border-b border-neutral-border bg-neutral-white px-4 py-5 sm:px-6">
        <Link
          href="/chat"
          className="mb-3 inline-flex size-10 items-center justify-center rounded-full border border-neutral-border"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="text-2xl font-bold">Chat settings</h1>
        <p className="mt-1 text-sm text-neutral-secondary">
          Personalise how your chats look and behave.
        </p>
      </header>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <SettingsCard
            title="General"
            rows={[
              {
                icon: Layers,
                label: 'Chat preference',
                sub: 'Check-ins and interests',
                href: '/settings?section=preferences',
              },
              {
                icon: ImageIcon,
                label: 'Wallpaper',
                sub: 'Choose a background for your chats',
              },
              {
                icon: Bell,
                label: 'Notifications',
                sub: 'Sounds, previews and badges',
                href: '/notifications',
              },
            ]}
          />

          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
            <p className="text-sm font-bold text-neutral-black">Privacy</p>
            <Toggle
              label="Read receipts"
              description="Let people see when you've read messages."
              checked={readReceipts}
              onChange={setReadReceipts}
            />
            <Toggle
              label="Show online status"
              description="Others can see when you're active."
              checked={showOnline}
              onChange={setShowOnline}
            />
            <Toggle
              label="Message requests"
              description="Allow messages from people outside your circles."
              checked={messageRequests}
              onChange={setMessageRequests}
            />
            <div className="mt-4 flex justify-end">
              <Button
                variant="brand"
                className="rounded-full"
                onClick={savePrivacy}
                disabled={update.isPending}
              >
                Save
              </Button>
            </div>
          </section>

          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
            <button
              type="button"
              className="flex w-full items-center gap-3 py-2 text-sm font-semibold text-primary-600"
            >
              <Download className="size-5" />
              Export chat history
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-3 py-2 text-sm font-semibold text-rose-600"
            >
              <Trash2 className="size-5" />
              Clear all chats
            </button>
          </section>
        </div>

        <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-4">
          <p className="text-xs font-bold uppercase text-neutral-secondary">
            Wallpaper preview
          </p>
          <div
            className={cn(
              'mt-3 rounded-2xl p-4',
              wp.className,
            )}
          >
            <p className="max-w-[85%] rounded-2xl bg-white px-3 py-2 text-sm shadow-sm">
              Hi Amy! Are you joining tonight?
            </p>
            <p className="ml-auto mt-2 max-w-[85%] rounded-2xl bg-primary-500 px-3 py-2 text-sm text-white">
              Yes! See you at 7 🥂
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {WALLPAPERS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWallpaper(w.id)}
                className={cn(
                  'size-9 rounded-xl ring-2 ring-offset-2',
                  w.className,
                  wallpaper === w.id ? 'ring-primary-500' : 'ring-transparent',
                )}
                aria-label={w.id}
              />
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function SettingsCard({
  title,
  rows,
}: {
  title: string
  rows: {
    icon: React.ComponentType<{ className?: string }>
    label: string
    sub: string
    href?: string
  }[]
}) {
  return (
    <section className="overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white">
      <p className="border-b border-neutral-border px-4 py-3 text-sm font-bold">
        {title}
      </p>
      {rows.map((row) => {
        const Icon = row.icon
        const body = (
          <span className="flex items-center gap-3 px-4 py-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Icon className="size-5" />
            </span>
            <span className="flex-1 text-left">
              <span className="block text-sm font-bold">{row.label}</span>
              <span className="text-xs text-neutral-secondary">{row.sub}</span>
            </span>
          </span>
        )
        if (row.href) {
          return (
            <Link key={row.label} href={row.href} className="block hover:bg-neutral-surface">
              {body}
            </Link>
          )
        }
        return (
          <div key={row.label} className="block">
            {body}
          </div>
        )
      })}
    </section>
  )
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="mt-4 flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className="text-xs text-neutral-secondary">{description}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary-500' : 'bg-neutral-border',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-6 rounded-full bg-white shadow transition-transform',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </button>
    </label>
  )
}
