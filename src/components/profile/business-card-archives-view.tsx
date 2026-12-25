'use client'

import * as React from 'react'
import Link from 'next/link'
import { Archive, Check, Plus, Trash2 } from 'lucide-react'

import { useMyBusinessesQuery, useRestoreBusinessMutation } from '@/app/(app)/directory/api-requests/businesses'
import {
  BusinessCardOwnerModals,
  type BusinessCardOwnerModalKind,
} from '@/components/profile/business-card-owner-modals'
import { SisterPageHeader } from '@/components/sisters/sister-page-header'
import { Button } from '@/components/ui/button'
import { archivedBusinesses } from '@/lib/directory/business-normalize'
import { mutationOnError } from '@/lib/api-error'
import { BusinessCardArchivesSkeleton } from '@/components/ui/content-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import type { DirectoryBusiness } from '@/types/directory-business'
import {
  profileBusinessArchivesGrid,
  profileBusinessArchivesHelpAside,
  profileBusinessHeaderCtaInline,
  profileBusinessHeaderCtaStacked,
  profileBusinessStackHelpFirst,
  profileBusinessStackMainSecond,
} from '@/lib/layout-breakpoints'
import { cn } from '@/lib/utils'

const ARCHIVE_AVATAR_TONES = [
  'bg-rose-400 text-white',
  'bg-orange-400 text-white',
  'bg-amber-300 text-amber-950',
  'bg-violet-400 text-white',
  'bg-emerald-400 text-white',
] as const

const ARCHIVE_HELP_POINTS = [
  'Archived businesses are hidden from your card and the directory.',
  'All details, links and reviews are kept safe.',
  'Restore anytime — it goes live again instantly.',
] as const

export function BusinessCardArchivesView() {
  const mineQuery = useMyBusinessesQuery()
  const restore = useRestoreBusinessMutation()
  const [deleteTarget, setDeleteTarget] = React.useState<DirectoryBusiness | null>(
    null,
  )
  const [ownerModal, setOwnerModal] =
    React.useState<BusinessCardOwnerModalKind>(null)

  const archived = archivedBusinesses(mineQuery.data ?? [])

  const openDelete = (business: DirectoryBusiness) => {
    setDeleteTarget(business)
    setOwnerModal('delete')
  }

  const onOwnerModalChange = (kind: BusinessCardOwnerModalKind) => {
    setOwnerModal(kind)
    if (kind === null) setDeleteTarget(null)
  }

  return (
    <div className="min-h-full w-full bg-neutral-background px-1 pb-10 pt-0 sm:px-2">
      <SisterPageHeader
        title="Business Archives"
        subtitle="View and restore archived businesses. Nothing is permanently lost."
        backHref="/profile/business-card"
        className="px-1 sm:px-2"
        trailing={
          <Button
            variant="brand"
            className={cn(
              'h-10 shrink-0 rounded-full px-4 text-sm',
              profileBusinessHeaderCtaInline,
            )}
            asChild
          >
            <Link href="/profile/business-card/new">
              <Plus className="size-4" />
              Add New Business
            </Link>
          </Button>
        }
      />

      <div className={cn('px-1 sm:px-2', profileBusinessHeaderCtaStacked)}>
        <Button variant="brand" className="h-11 w-full rounded-full text-sm" asChild>
          <Link href="/profile/business-card/new">
            <Plus className="size-4" />
            Add New Business
          </Link>
        </Button>
      </div>

      {mineQuery.isPending ? (
        <BusinessCardArchivesSkeleton />
      ) : (
        <ArchivesGrid
          archived={archived}
          onRestore={restore}
          onDeleteRequest={openDelete}
        />
      )}

      <BusinessCardOwnerModals
        business={deleteTarget}
        openKind={ownerModal}
        onOpenKindChange={onOwnerModalChange}
        surface="archives"
      />
    </div>
  )
}

function ArchivesGrid({
  archived,
  onRestore,
  onDeleteRequest,
}: {
  archived: ReturnType<typeof archivedBusinesses>
  onRestore: ReturnType<typeof useRestoreBusinessMutation>
  onDeleteRequest: (business: DirectoryBusiness) => void
}) {
  return (
    <div className={cn('mt-6 px-1 sm:px-2', profileBusinessArchivesGrid)}>
      <section
        className={cn(
          'dang-surface h-fit w-full min-w-0 self-start divide-y divide-neutral-border overflow-hidden rounded-[20px] bg-neutral-white',
          profileBusinessStackMainSecond,
        )}
      >
        {archived.length === 0 ? (
          <EmptyState
            compact
            className="py-12"
            icon={Archive}
            title="No archived businesses"
            description="When you archive a card from My Business Card, it will show up here so you can restore or delete it."
            actions={
              <Button variant="outline" className="rounded-full" asChild>
                <Link href="/profile/business-card">Back to my cards</Link>
              </Button>
            }
          />
        ) : (
          archived.map((b, index) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                {b.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.logoUrl}
                    alt=""
                    className="size-11 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span
                    className={cn(
                      'inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold',
                      ARCHIVE_AVATAR_TONES[index % ARCHIVE_AVATAR_TONES.length],
                    )}
                  >
                    {b.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-neutral-black">{b.name}</p>
                  <p className="text-xs text-neutral-secondary">
                    {b.archivedAtLabel
                      ? `Archived on ${b.archivedAtLabel}`
                      : 'Archived'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 rounded-full bg-primary-50 px-5 text-sm font-semibold text-primary-700 hover:bg-primary-100"
                  disabled={onRestore.isPending}
                  onClick={() =>
                    onRestore.mutate(b.id, {
                      onError: mutationOnError('Could not restore'),
                    })
                  }
                >
                  Restore
                </Button>
                <button
                  type="button"
                  aria-label="Delete permanently"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-rose-200 bg-neutral-white text-rose-600 transition-colors hover:bg-rose-50"
                  onClick={() => onDeleteRequest(b)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <ArchiveHelpAside />
    </div>
  )
}

function ArchiveHelpAside() {
  return (
    <aside
      className={cn(
        'dang-surface h-fit self-start rounded-[20px] bg-neutral-white p-5',
        profileBusinessStackHelpFirst,
        profileBusinessArchivesHelpAside,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          <Archive className="size-5" strokeWidth={2} />
        </span>
        <h2 className="text-base font-bold text-neutral-black">How archiving works</h2>
      </div>
      <ul className="mt-4 space-y-3">
        {ARCHIVE_HELP_POINTS.map((line) => (
          <li key={line} className="flex items-start gap-2.5 text-sm text-neutral-secondary">
            <span
              className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
              aria-hidden
            >
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="leading-snug">{line}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}