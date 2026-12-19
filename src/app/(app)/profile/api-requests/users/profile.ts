'use client'

import {
  AUTH_SESSION,
  HANDLE_AVAILABILITY,
  USER_INTERESTS,
  USER_PUBLIC_PROFILE,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { apiHandle } from '@/lib/users/handle'
import { normalizeProfileInterestsList } from '@/lib/users/interests'
import type { UpdateProfileBody } from '@/types/auth'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useProfileInterestsQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_INTERESTS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/interests')
      return normalizeProfileInterestsList(data)
    },
    staleTime: 60 * 60 * 1000,
  })
}

export function useUpdateProfileMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: UpdateProfileBody) => {
      const patch = { ...body }
      if (patch.handle) patch.handle = apiHandle(patch.handle)
      await request.patch('/users/me/profile', patch)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
      await queryClient.invalidateQueries({ queryKey: [USER_PUBLIC_PROFILE] })
    },
  })
}

export function useHandleAvailability(handle: string, enabled: boolean) {
  const request = useRequest()
  const normalized = apiHandle(handle)

  return useQuery({
    queryKey: [HANDLE_AVAILABILITY, normalized],
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        '/users/handle/availability',
        { params: { handle: normalized } },
      )
      const envelope =
        data && typeof data === 'object' && 'data' in (data as object)
          ? (data as { data: { available?: boolean } }).data
          : (data as { available?: boolean })
      return {
        available: envelope?.available === true,
      }
    },
    enabled: enabled && normalized.length >= 3,
    retry: false,
  })
}