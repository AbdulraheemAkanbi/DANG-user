'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Download, Share } from 'lucide-react'
import { toast } from 'sonner'

import {
  useOwnerBusinessesQuery,
  useSaveBusinessMutation,
} from '@/app/(app)/directory/api-requests/businesses'
import { useUserGroupsInCommonQuery } from '@/app/(app)/profile/api-requests/relationships'
import {
  usePublicProfileQuery,
  useUserByHandleQuery,
} from '@/app/(app)/profile/api-requests/users'
import { useAuthSession } from '@/app/signin/request'
import { MarketingThumbnail } from '@/components/ui/marketing-thumbnail'
import { useShareSheet } from '@/components/share/use-share-sheet'
import { businessCardSharePayload } from '@/lib/directory/business-share'
import { mutationOnError } from '@/lib/api-error'
import { isProfileSelfHubPath } from '@/lib/profile/profile-routes-layout'

const SELF_SEGMENTS = new Set(['people', 'spaces-in-common', 'business-card'])

function handleSlugFromPath(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] !== 'profile' || parts.length < 3) return null
  if (parts[2] !== 'business-card') return null
  const segment = parts[1]!
  if (SELF_SEGMENTS.has(segment)) return null
  return segment.replace(/^@/, '').toLowerCase()
}

export function ProfileBusinessCardAsidePanelInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { data: session } = useAuthSession()

  const isSelfHub =
    pathname.includes('/business-card') && isProfileSelfHubPath(pathname)
  const handleSlug = handleSlugFromPath(pathname)

  const { data: hit } = useUserByHandleQuery(handleSlug)
  const { data: otherProfile } = usePublicProfileQuery(hit?.id ?? null)
  const ownerUserId = isSelfHub ? session?.id ?? null : otherProfile?.id ?? null

  const ownerQuery = useOwnerBusinessesQuery(
    ownerUserId,
    Boolean(ownerUserId) && !isSelfHub,
  )

  const businesses = ownerQuery.data ?? []
  const cardIndex = Math.max(
    0,
    Number.parseInt(searchParams.get('card') ?? '0', 10) || 0,
  )
  const active =
    businesses[Math.min(cardIndex, Math.max(0, businesses.length - 1))]
    ?? businesses[0]
    ?? null

  const groupsQuery = useUserGroupsInCommonQuery(
    !isSelfHub ? ownerUserId : null,
    !isSelfHub,
  )

  const saveBusiness = useSaveBusinessMutation()
  const { openShare, shareDialog } = useShareSheet()

  if (isSelfHub) return null

  const onSave = () => {
    if (!active) return
    saveBusiness.mutate(active.id, {
      onSuccess: () => toast.success('Saved to your contacts'),
      onError: mutationOnError('Could not save card'),
    })
  }

  const onShare = () => {
    if (!otherProfile) return
    openShare(
      businessCardSharePayload(
        otherProfile,
        active,
        cardIndex,
      ),
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="dang-surface bg-neutral-white p-4">
        <div className="flex flex-col gap-2">
          <ActionBtn
            primary
            icon={Download}
            label="Save to contacts"
            onClick={onSave}
            disabled={!active || saveBusiness.isPending}
          />
          <ActionBtn icon={Share} label="Share card" onClick={onShare} />
        </div>
      </section>
      {shareDialog}

      <section className="dang-surface bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">
          Where you crossed paths
        </h2>
        <ul className="mt-3 space-y-3">
          {groupsQuery.isPending ? (
            <li className="h-14 animate-pulse rounded-xl bg-neutral-surface" />
          ) : null}
          {(groupsQuery.data ?? []).slice(0, 4).map((item) => (
            <li key={item.id}>
              <Link
                href={item.slug ? `/spaces/${item.slug}` : '/spaces'}
                className="flex items-center gap-3 rounded-xl transition-colors hover:bg-neutral-surface/80"
              >
                <MarketingThumbnail
                  seed={`path-${item.id}`}
                  className="size-12 shrink-0 rounded-xl"
                  sizes="48px"
                />
                <div className="min-w-0 flex-1 py-0.5">
                  <p className="text-sm font-bold text-neutral-black">{item.name}</p>
                  <p className="text-xs text-neutral-secondary">
                    {item.memberCount} members
                  </p>
                </div>
              </Link>
            </li>
          ))}
          {!groupsQuery.isPending && (groupsQuery.data ?? []).length === 0 ? (
            <p className="text-xs text-neutral-secondary">
              No shared spaces yet.
            </p>
          ) : null}
        </ul>
      </section>
    </div>
  )
}

function ActionBtn({
  primary,
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  primary?: boolean
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        primary
          ? 'flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary-500 text-sm font-bold text-white disabled:opacity-50'
          : 'flex h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-border bg-neutral-white text-sm font-bold text-neutral-black disabled:opacity-50'
      }
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}