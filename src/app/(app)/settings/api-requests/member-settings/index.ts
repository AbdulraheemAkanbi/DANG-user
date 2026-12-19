'use client'

import {
  USER_MEMBER_SETTINGS,
  USER_PROFILE_COMPLETENESS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeMemberSettings,
  normalizeProfileCompleteness,
  settingsPatchFromPartial,
} from '@/lib/users/settings-normalize'
import type { MemberSettingsPatch } from '@/types/member-settings'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useMemberSettingsQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_MEMBER_SETTINGS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/me/settings')
      return normalizeMemberSettings(data)
    },
  })
}

export function useUpdateMemberSettingsMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (patch: MemberSettingsPatch) => {
      const body = settingsPatchFromPartial(patch)
      if (Object.keys(body).length === 0) return
      await request.patch('/users/me/settings', body)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [USER_MEMBER_SETTINGS] })
    },
  })
}

export function useProfileCompletenessQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [USER_PROFILE_COMPLETENESS],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/users/me/completeness')
      return normalizeProfileCompleteness(data)
    },
    enabled,
    staleTime: 60_000,
  })
}