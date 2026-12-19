'use client'

import { useRequest } from '@/hooks/use-request'
import type { ChangePasswordBody } from '@/types/auth'
import { useMutation } from '@tanstack/react-query'

export function useChangePasswordMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (body: ChangePasswordBody) => {
      await request.patch('/auth/password', body)
    },
  })
}