import type { LucideIcon } from 'lucide-react'
import {
  Briefcase,
  Coins,
  Heart,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'

/** Hub “Your spaces” tile mixes — literal classes for Tailwind. */
export const HUB_SPACE_TILE_GRADIENTS = [
  'bg-gradient-to-br from-[#6B5AE0] via-[#5B4AD4] to-[#4338CA]',
  'bg-gradient-to-br from-[#2DB87A] via-[#22A06B] to-[#0F7A4F]',
  'bg-gradient-to-br from-[#E8894A] via-[#D4723A] to-[#B85C28]',
  'bg-gradient-to-br from-[#E8539B] via-[#D946A8] to-[#9B2C6E]',
  'bg-gradient-to-br from-[#5B8FD4] via-[#4A7FC4] to-[#3A6FA8]',
] as const

export type HubSpaceTileGradient = (typeof HUB_SPACE_TILE_GRADIENTS)[number]

const CATEGORY_GRADIENT_INDEX: Record<string, number> = {
  business: 0,
  career: 1,
  networking: 1,
  finance: 2,
  finances: 2,
  money: 2,
  social: 3,
  relationships: 3,
  wellness: 4,
  community: 4,
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  business: Briefcase,
  career: TrendingUp,
  networking: Users,
  finance: Coins,
  finances: Coins,
  money: Coins,
  social: Heart,
  relationships: Heart,
  wellness: Sparkles,
}

function categoryKey(category: string): string {
  return category.trim().toLowerCase()
}

export function hubSpaceGradientForSpace(space: {
  id: string
  category: string
}): HubSpaceTileGradient {
  const key = categoryKey(space.category)
  const idx = CATEGORY_GRADIENT_INDEX[key]
  if (idx != null) return HUB_SPACE_TILE_GRADIENTS[idx]

  let hash = 0
  for (let i = 0; i < space.id.length; i += 1) {
    hash = (hash + space.id.charCodeAt(i)) % HUB_SPACE_TILE_GRADIENTS.length
  }
  return HUB_SPACE_TILE_GRADIENTS[hash]
}

export function hubSpaceIconForCategory(category: string): LucideIcon {
  const key = categoryKey(category)
  return CATEGORY_ICONS[key] ?? Sparkles
}