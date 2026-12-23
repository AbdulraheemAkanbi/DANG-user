'use client'

import * as React from 'react'

import { usePerksDropsQuery } from '@/app/(app)/lifestyle/api-requests/perks'
import {
  perksDropToLifestyleProduct,
  perksDropToPastDrop,
} from '@/lib/perks/normalize'
import type { NormalizedPerksDrop } from '@/types/perks'

type UseLifestyleCatalogOptions = {
  page?: number
  pageSize?: number
}

export function useLifestyleCatalog(options?: UseLifestyleCatalogOptions) {
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 20
  const query = usePerksDropsQuery(page, pageSize)
  const drops = React.useMemo(() => query.data?.items ?? [], [query.data?.items])

  const featured = React.useMemo(() => {
    const open = drops.find((d) => d.isEarlyAccessOpen)
    if (open) return open
    const now = Date.now()
    const upcoming = [...drops]
      .filter(
        (d) =>
          d.earlyAccessStartsAt
          && Date.parse(d.earlyAccessStartsAt) > now,
      )
      .sort(
        (a, b) =>
          Date.parse(a.earlyAccessStartsAt!)
          - Date.parse(b.earlyAccessStartsAt!),
      )
    if (upcoming[0]) return upcoming[0]
    return drops[0] ?? null
  }, [drops])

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
    dropsPage: query.data,
    featured,
    pastDrops,
    getDropBySlug,
    getProductBySlug,
  }
}