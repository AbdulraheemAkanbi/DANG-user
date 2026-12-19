'use client'

import * as React from 'react'

import { usePerksDropsQuery } from '@/app/(app)/lifestyle/api-requests/perks'
import {
  perksDropToLifestyleProduct,
  perksDropToPastDrop,
} from '@/lib/perks/normalize'
import type { NormalizedPerksDrop } from '@/types/perks'

export function useLifestyleCatalog() {
  const query = usePerksDropsQuery()
  const drops = React.useMemo(() => query.data ?? [], [query.data])

  const featured = React.useMemo(
    () => drops.find((d) => d.isEarlyAccessOpen) ?? drops[0] ?? null,
    [drops],
  )

  const pastDrops = React.useMemo(
    () => drops.filter((d) => d.id !== featured?.id).map(perksDropToPastDrop),
    [drops, featured?.id],
  )

  function getDropBySlug(slug: string): NormalizedPerksDrop | undefined {
    return drops.find((d) => d.slug === slug || d.id === slug)
  }

  function getProductBySlug(slug: string) {
    const drop = getDropBySlug(slug)
    return drop ? perksDropToLifestyleProduct(drop) : undefined
  }

  return {
    ...query,
    drops,
    featured,
    pastDrops,
    getDropBySlug,
    getProductBySlug,
  }
}