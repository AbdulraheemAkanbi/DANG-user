import type { PostReactionType } from '@/app/(app)/home/api-requests/posts/actions'
import {
  HandHeart,
  Heart,
  PartyPopper,
  Sparkles,
} from 'lucide-react'

export const POST_REACTION_TYPES: readonly PostReactionType[] = [
  'LIKE',
  'PRAY',
  'CELEBRATE',
  'SUPPORT',
] as const

export const POST_REACTION_META: Record<
  PostReactionType,
  { label: string; icon: typeof Heart }
> = {
  LIKE: { label: 'Like', icon: Heart },
  PRAY: { label: 'Pray', icon: Sparkles },
  CELEBRATE: { label: 'Celebrate', icon: PartyPopper },
  SUPPORT: { label: 'Support', icon: HandHeart },
}

export function reactionIcon(type: PostReactionType | null | undefined) {
  if (!type) return Heart
  return POST_REACTION_META[type].icon
}

export function reactionLabel(type: PostReactionType | null | undefined) {
  if (!type) return 'React'
  return POST_REACTION_META[type].label
}