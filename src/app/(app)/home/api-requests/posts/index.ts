'use client'

import {
  COMMUNITY_FEED,
  FOLLOWING_FEED,
  FOR_YOU_FEED,
  POSTS_MINE,
  POSTS_TRENDING,
  POSTS_USER,
  SPACE_POSTS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { CreatePostBody } from '@/types/posts'
import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function buildCreatePostPayload(input: CreatePostBody): CreatePostBody {
  const body = input.body.trim()
  const payload: CreatePostBody = {
    body,
    contentType: input.contentType ?? 'TEXT',
    isAnonymous: input.isAnonymous ?? false,
  }

  if (input.spaceId && UUID_RE.test(input.spaceId)) {
    payload.spaceId = input.spaceId
  }
  if (input.parentId && UUID_RE.test(input.parentId)) {
    payload.parentId = input.parentId
  }
  if (input.mediaUploadIds?.length) {
    payload.mediaUploadIds = input.mediaUploadIds.slice(0, 4)
  }
  if (input.isGated) {
    payload.isGated = true
    if (input.minTier) payload.minTier = input.minTier
  }
  if (input.scheduledFor) {
    payload.scheduledFor = input.scheduledFor
  }

  return payload
}

export async function invalidateFeedsAfterNewPost(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [FOR_YOU_FEED] }),
    queryClient.invalidateQueries({ queryKey: [FOLLOWING_FEED] }),
    queryClient.invalidateQueries({ queryKey: [COMMUNITY_FEED] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_POSTS] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_MINE] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_USER] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_TRENDING] }),
  ])
}

export function useCreatePostMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreatePostBody) => {
      const payload = buildCreatePostPayload(input)
      await request.post('/posts', payload)
    },
    onSuccess: async () => {
      await invalidateFeedsAfterNewPost(queryClient)
    },
  })
}