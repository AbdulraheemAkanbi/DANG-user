'use client'

import * as React from 'react'
import Link from 'next/link'
import { Archive, Trash2 } from 'lucide-react'

import {
  useArchiveBusinessMutation,
  useDeleteBusinessMutation,
} from '@/app/(app)/directory/api-requests/businesses'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { mutationOnError } from '@/lib/api-error'
import type { DirectoryBusiness } from '@/types/directory-business'

export type BusinessCardOwnerModalKind =
  | 'archive'
  | 'delete'
  | 'archived-done'
  | 'deleted-done'
  | null

export function BusinessCardOwnerModals({
  business,
  openKind,
  onOpenKindChange,
  onAfterChange,
  surface = 'hub',
}: {
  business: DirectoryBusiness | null
  openKind: BusinessCardOwnerModalKind
  onOpenKindChange: (kind: BusinessCardOwnerModalKind) => void
  onAfterChange?: () => void
  /** Archives page: delete flow only (no “archive instead” pitch). */
  surface?: 'hub' | 'archives'
}) {
  const archive = useArchiveBusinessMutation()
  const del = useDeleteBusinessMutation()

  if (!business) return null

  const close = () => onOpenKindChange(null)

  return (
    <>
      <Modal
        open={openKind === 'archive'}
        onOpenChange={(o) => !o && close()}
        size="sm"
      >
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Archive className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Archive {business.name}?</h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            Archiving hides your business quietly, and nothing is lost.
          </p>
          <div className="mt-4 flex w-full gap-2 pt-2">
            <Button variant="outline" className="flex-1 rounded-full" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="brand"
              className="flex-1 rounded-full"
              disabled={archive.isPending}
              onClick={() => {
                archive.mutate(business.id, {
                  onSuccess: () => {
                    onAfterChange?.()
                    onOpenKindChange('archived-done')
                  },
                  onError: mutationOnError('Could not archive'),
                })
              }}
            >
              Archive Business
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={openKind === 'delete'}
        onOpenChange={(o) => !o && close()}
        size="sm"
      >
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <Trash2 className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Delete {business.name}?</h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            This can&apos;t be undone. Your business card and all details will be
            gone for good.
          </p>
          {surface === 'hub' ? (
            <p className="mt-3 w-full rounded-xl bg-primary-50 px-3 py-2 text-xs text-primary-800">
              Just taking a break?{' '}
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => onOpenKindChange('archive')}
              >
                Archive it instead
              </button>
              {' — nothing is lost.'}
            </p>
          ) : null}
          <div className="mt-4 flex w-full gap-2 pt-2">
            <Button variant="outline" className="flex-1 rounded-full" onClick={close}>
              Cancel
            </Button>
            <Button
              className="flex-1 rounded-full bg-rose-600 text-white hover:bg-rose-700"
              disabled={del.isPending}
              onClick={() => {
                del.mutate(business.id, {
                  onSuccess: () => {
                    onAfterChange?.()
                    onOpenKindChange('deleted-done')
                  },
                  onError: mutationOnError('Could not delete'),
                })
              }}
            >
              Yes, delete
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={openKind === 'archived-done'}
        onOpenChange={(o) => !o && close()}
        size="sm"
        showClose={false}
      >
        <div className="flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
            ✓
          </span>
          <h2 className="mt-4 text-lg font-bold">{business.name} is archived</h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            Your card and directory listing are hidden. Everything you added is
            saved.
          </p>
          <Button variant="brand" className="mt-6 w-full rounded-full" onClick={close}>
            Done
          </Button>
          <Link
            href="/profile/business-card/archives"
            className="mt-3 text-sm font-semibold text-primary-600"
          >
            View archives
          </Link>
        </div>
      </Modal>

      <Modal
        open={openKind === 'deleted-done'}
        onOpenChange={(o) => !o && close()}
        size="sm"
        showClose={false}
      >
        <div className="flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-rose-50 text-2xl text-rose-600">
            ×
          </span>
          <h2 className="mt-4 text-lg font-bold">{business.name} has been deleted</h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            Your business card and directory listing are gone.
          </p>
          <Button variant="brand" className="mt-6 w-full rounded-full" onClick={close}>
            Done
          </Button>
        </div>
      </Modal>
    </>
  )
}