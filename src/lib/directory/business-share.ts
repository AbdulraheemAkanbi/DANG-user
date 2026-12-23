import type { ShareSheetPayload } from '@/components/share/use-share-sheet'
import type { ProfileRecord } from '@/lib/profile-data'

/** Link recipients open — always the member’s public business card page. */
export function businessCardPublicSharePath(
  profile: Pick<ProfileRecord, 'handleSlug'>,
  cardIndex = 0,
) {
  const slug = profile.handleSlug.replace(/^@/, '').trim()
  const path = `/profile/${encodeURIComponent(slug)}/business-card`
  return cardIndex > 0 ? `${path}?card=${cardIndex}` : path
}

export function businessCardSharePayload(
  profile: Pick<ProfileRecord, 'handleSlug' | 'name'>,
  business: { name: string; tagline?: string } | null,
  cardIndex: number,
): ShareSheetPayload {
  return {
    title: business?.name?.trim() || `${profile.name}'s business card`,
    sharePath: businessCardPublicSharePath(profile, cardIndex),
    description:
      business?.tagline?.trim()
      || `View ${profile.name}'s business card on Dang!`,
    sheetTitle: 'Share card',
  }
}