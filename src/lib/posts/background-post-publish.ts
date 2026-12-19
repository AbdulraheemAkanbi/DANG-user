import type { AxiosInstance } from 'axios'
import type { QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import {
  buildCreatePostPayload,
  invalidateFeedsAfterNewPost,
} from '@/app/(app)/home/api-requests/posts'
import type { CreatePostBody } from '@/types/posts'

let backgroundPublishActive = false

export function isBackgroundPostPublishActive() {
  return backgroundPublishActive
}

export type BackgroundPostPublishOptions = {
  request: AxiosInstance
  queryClient: QueryClient
  payload: CreatePostBody
  resolveUploadIds: () => Promise<string[]>
  successMessage: string
  cleanup?: () => void
}

export async function publishPostInBackground(
  options: BackgroundPostPublishOptions,
): Promise<void> {
  if (backgroundPublishActive) {
    toast.message('Another post is still publishing. Please wait.')
    return
  }

  backgroundPublishActive = true
  const toastId = toast.loading('Upload in progress — publishing your post…')

  try {
    const mediaUploadIds = await options.resolveUploadIds()
    const payload = buildCreatePostPayload({
      ...options.payload,
      mediaUploadIds:
        mediaUploadIds.length > 0 ? mediaUploadIds : undefined,
    })
    await options.request.post('/posts', payload)
    await invalidateFeedsAfterNewPost(options.queryClient)
    toast.success(options.successMessage, { id: toastId })
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Could not publish your post. Try again.'
    toast.error(message, { id: toastId })
  } finally {
    backgroundPublishActive = false
    options.cleanup?.()
  }
}