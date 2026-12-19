'use client'

import { uploadProfileImage } from '@/lib/uploads/upload-member-file'
import type { ProfileUploadPurpose } from '@/types/uploads'
import { useRequest } from '@/hooks/use-request'
import { useMutation } from '@tanstack/react-query'

export function useConfirmProfileUploadMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async ({
      purpose,
      file,
    }: {
      purpose: ProfileUploadPurpose
      file: File
    }) => uploadProfileImage(request, purpose, file),
  })
}