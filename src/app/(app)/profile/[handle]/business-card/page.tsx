import { Suspense } from 'react'

import { ProfileBusinessCardConnected } from '@/components/profile/profile-business-card-connected'

type PageProps = {
  params: { handle: string }
}

export default function ProfileBusinessCardPage({ params }: PageProps) {
  return (
    <Suspense fallback={<BusinessCardPageFallback />}>
      <ProfileBusinessCardConnected mode="other" handleSlug={params.handle} />
    </Suspense>
  )
}

function BusinessCardPageFallback() {
  return (
    <div className="mx-4 mt-8 h-64 animate-pulse rounded-3xl bg-neutral-surface" />
  )
}