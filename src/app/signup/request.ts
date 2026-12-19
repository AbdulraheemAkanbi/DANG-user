'use client'

import type { AuthData } from '@/components/auth/types'
import { postPublic } from '@/hooks/use-request'
import { getCountryByIso } from '@/lib/countries'
import { toE164Phone } from '@/lib/auth/phone'
import {
  applyAuthSession,
  clearAuthSession,
} from '@/lib/auth/session'
import { useUpdateProfileMutation } from '@/app/(app)/profile/api-requests/users/profile'
import { apiHandle } from '@/lib/users/handle'
import type { AuthResponse, RegisterBody, UpdateProfileBody } from '@/types/auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export { useHandleAvailability } from '@/app/(app)/profile/api-requests/users/profile'

const TERMS_VERSION = '2024-12'

export function useRegisterMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: AuthData) => {
      await clearAuthSession()
      const displayName = `${data.firstName.trim()} ${data.lastName.trim()}`.trim()
      const body: RegisterBody = {
        email: data.email.trim(),
        password: data.password,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        termsVersion: TERMS_VERSION,
        displayName,
      }
      const phone = toE164Phone(data)
      if (phone) body.phone = phone
      const country = getCountryByIso(data.countryIso)
      if (country?.name) body.country = country.name

      const { data: auth } = await postPublic<AuthResponse>('/auth/register', body)
      return auth
    },
    onSuccess: async (auth) => {
      await applyAuthSession(auth, queryClient)
    },
  })
}

export function useCompleteOnboardingMutation() {
  const updateProfile = useUpdateProfileMutation()

  return useMutation({
    mutationFn: async (data: AuthData) => {
      const patch: UpdateProfileBody = {}
      const handle = apiHandle(data.handle)
      if (handle.length >= 3) patch.handle = handle
      if (data.interests.length > 0) {
        patch.interests = [...data.interests]
      }
      if (data.runsBusiness !== null) patch.runsBusiness = data.runsBusiness
      const displayName = `${data.firstName.trim()} ${data.lastName.trim()}`.trim()
      if (displayName.length >= 2) patch.displayName = displayName
      const country = getCountryByIso(data.countryIso)
      if (country?.name) patch.country = country.name

      if (Object.keys(patch).length === 0) return
      await updateProfile.mutateAsync(patch)
    },
  })
}