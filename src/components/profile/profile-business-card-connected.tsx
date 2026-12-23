'use client'

import * as React from 'react'
import { notFound, useRouter, useSearchParams } from 'next/navigation'

import {
  useMyBusinessesQuery,
  useOwnerBusinessesQuery,
} from '@/app/(app)/directory/api-requests/businesses'
import { useAuthSession } from '@/app/signin/request'
import {
  usePublicProfileQuery,
  useUserByHandleQuery,
} from '@/app/(app)/profile/api-requests/users'
import { ProfileBusinessCardView } from '@/components/profile/profile-business-card-view'
import { BusinessCardRouteSkeleton } from '@/components/ui/content-skeleton'
import {
  activeProfileBusinesses,
  archivedBusinesses,
} from '@/lib/directory/business-normalize'
import { authUserToProfileRecord } from '@/lib/users/normalize'

type ProfileBusinessCardSelfRouteProps = {
  mode: 'self'
}

type ProfileBusinessCardOtherRouteProps = {
  mode: 'other'
  handleSlug: string
}

export function ProfileBusinessCardConnected(
  props: ProfileBusinessCardSelfRouteProps | ProfileBusinessCardOtherRouteProps,
) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useAuthSession()
  const isSelf = props.mode === 'self'

  const handleSlug =
    props.mode === 'other'
      ? props.handleSlug.replace(/^@/, '').toLowerCase()
      : ''

  const { data: hit, isPending: resolving } = useUserByHandleQuery(
    isSelf ? null : handleSlug,
  )
  const { data: otherProfile, isPending: loadingOther } = usePublicProfileQuery(
    isSelf ? null : hit?.id ?? null,
  )

  const ownerUserId = isSelf ? session?.id ?? null : otherProfile?.id ?? null

  const mineQuery = useMyBusinessesQuery(isSelf && Boolean(session?.id))
  const ownerQuery = useOwnerBusinessesQuery(
    ownerUserId,
    !isSelf && Boolean(ownerUserId),
  )

  const cardIndex = Math.max(
    0,
    Number.parseInt(searchParams.get('card') ?? '0', 10) || 0,
  )

  const setCardIndex = React.useCallback(
    (index: number) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set('card', String(index))
      router.replace(`?${params.toString()}`, { scroll: false })
    },
    [router, searchParams],
  )

  const profile = React.useMemo(() => {
    if (isSelf && session) return authUserToProfileRecord(session)
    return otherProfile ?? null
  }, [isSelf, session, otherProfile])

  const allBusinesses = isSelf ? mineQuery.data ?? [] : ownerQuery.data ?? []
  const businesses = activeProfileBusinesses(allBusinesses)
  const archivedCount = archivedBusinesses(allBusinesses).length

  const safeIndex =
    businesses.length === 0
      ? 0
      : Math.min(cardIndex, businesses.length - 1)

  React.useEffect(() => {
    if (businesses.length > 0 && safeIndex !== cardIndex) {
      setCardIndex(safeIndex)
    }
  }, [businesses.length, cardIndex, safeIndex, setCardIndex])

  if (isSelf) {
    if (!session && !mineQuery.isPending) {
      return (
        <div className="px-4 py-10 text-sm text-neutral-secondary">
          Sign in to manage your business card.
        </div>
      )
    }
  } else {
    if (resolving || loadingOther) {
      return <BusinessCardRouteSkeleton isSelf={false} />
    }
    if (!hit || !otherProfile) notFound()
    if (session?.id === otherProfile.id) {
      return <ProfileBusinessCardConnected mode="self" />
    }
  }

  const loading = isSelf ? mineQuery.isPending : ownerQuery.isPending
  if (!profile) return <BusinessCardRouteSkeleton isSelf={isSelf} />

  if (!loading && businesses.length === 0 && !isSelf) {
    notFound()
  }

  return (
    <ProfileBusinessCardView
      profile={profile}
      isSelf={isSelf}
      businesses={businesses}
      activeBusiness={businesses[safeIndex] ?? null}
      cardIndex={safeIndex}
      setCardIndex={setCardIndex}
      loading={loading}
      archivedCount={archivedCount}
    />
  )
}