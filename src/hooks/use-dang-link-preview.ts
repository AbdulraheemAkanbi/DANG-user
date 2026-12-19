'use client'

import { useQuery } from '@tanstack/react-query'

import {
  fetchDangLinkPreview,
  type ParsedDangLink,
} from '@/lib/chat/dang-link-preview'
import { getApiClient } from '@/hooks/use-request'

export function useDangLinkPreview(link: ParsedDangLink | null | undefined) {
  return useQuery({
    queryKey: ['dang-link-preview', link?.kind, link?.id, link?.spaceId, link?.path],
    enabled: Boolean(link),
    queryFn: () => fetchDangLinkPreview(getApiClient(), link!),
    staleTime: 10 * 60_000,
    retry: 1,
  })
}