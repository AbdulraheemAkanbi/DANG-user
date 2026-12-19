'use client'

import type { AxiosError } from 'axios'

import { USER_LOCATION, USERS_NEARBY } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeMemberLocationStatus,
  type MemberLocationStatus,
} from '@/lib/users/location'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type SetLocationBody = {
  latitude: number
  longitude: number
}

export function useMemberLocationQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_LOCATION],
    queryFn: async () => {
      try {
        const { data } = await request.get<unknown>('/users/me/location')
        return normalizeMemberLocationStatus(data)
      } catch (error) {
        const status = (error as AxiosError)?.response?.status
        if (status === 404) {
          return { sharing: false, updatedAt: null } satisfies MemberLocationStatus
        }
        throw error
      }
    },
  })
}

export function useShareLocationMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: SetLocationBody) => {
      await request.put('/users/me/location', body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [USER_LOCATION] })
      await queryClient.invalidateQueries({ queryKey: [USERS_NEARBY] })
    },
  })
}

export function useStopSharingLocationMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.delete('/users/me/location')
    },
    onSuccess: async () => {
      queryClient.setQueryData<MemberLocationStatus>([USER_LOCATION], {
        sharing: false,
        updatedAt: null,
      })
      await queryClient.invalidateQueries({ queryKey: [USER_LOCATION] })
      await queryClient.invalidateQueries({ queryKey: [USERS_NEARBY] })
    },
  })
}