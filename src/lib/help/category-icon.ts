import type { CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  Calendar,
  CreditCard,
  HelpCircle,
  MessageSquare,
  Shield,
  Store,
  User,
  Users,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  user: User,
  'credit-card': CreditCard,
  calendar: Calendar,
  'book-open': BookOpen,
  'message-square': MessageSquare,
  users: Users,
  shield: Shield,
  store: Store,
}

export function helpCategoryIcon(name: string): LucideIcon {
  const key = name.trim().toLowerCase()
  return ICON_MAP[key] ?? HelpCircle
}

/** Tailwind classes from API hex colour */
export function helpCategoryIconStyles(color: string): {
  iconBg: string
  iconColor: string
  style?: CSSProperties
} {
  const hex = /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#817CE6'
  return {
    iconBg: 'bg-neutral-surface',
    iconColor: 'text-neutral-dark',
    style: {
      backgroundColor: `${hex}22`,
      color: hex,
    },
  }
}