'use client'

import {
  COMMUNITY_FEED,
  FEED_POST,
  FOLLOWING_FEED,
  FOR_YOU_FEED,
  POSTS_LIKED,
  POSTS_MUTED,
  POSTS_MINE,
  POSTS_SAVED,
  POSTS_TRENDING,
  POSTS_USER,
  POSTS_USER_REPOSTS,
  SPACE_POSTS,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export type PostReactionType = 'LIKE' | 'PRAY' | 'CELEBRATE' | 'SUPPORT'

async function invalidatePostSurfaces(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [FOR_YOU_FEED] }),
    queryClient.invalidateQueries({ queryKey: [FOLLOWING_FEED] }),
    queryClient.invalidateQueries({ queryKey: [COMMUNITY_FEED] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_POSTS] }),
    queryClient.invalidateQueries({ queryKey: [FEED_POST] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_MINE] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_USER] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_USER_REPOSTS] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_SAVED] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_LIKED] }),
    queryClient.invalidateQueries({ queryKey: [POSTS_TRENDING] }),
  ])
}

export function useSavePostMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      postId,
      saved,
    }: {
      postId: string
      saved: boolean
    }) => {
      if (saved) {
        await request.delete(`/posts/${postId}/save`)
      } else {
        await request.post(`/posts/${postId}/save`)
      }
    },
    onSuccess: async () => {
      await invalidatePostSurfaces(queryClient)
    },
  })
}

export type ReportPostInput = {
  postId: string
  reason: string
  comment?: string
}

export function useReportPostMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async ({ postId, reason, comment }: ReportPostInput) => {
      const body: { reason: string; comment?: string } = { reason }
      if (comment?.trim()) body.comment = comment.trim()
      await request.post(`/posts/${postId}/report`, body)
    },
  })
}

export function useRepostMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      postId,
      spaceId,
      comment,
    }: {
      postId: string
      spaceId?: string
      comment?: string
    }) => {
      const body: { spaceId?: string; comment?: string } = {}
      if (spaceId) body.spaceId = spaceId
      if (comment?.trim()) body.comment = comment.trim()
      await request.post(`/posts/${postId}/repost`, body)
    },
    onSuccess: async () => {
      await invalidatePostSurfaces(queryClient)
    },
  })
}

export function usePostReactionMutation(postId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      target,
      current,
    }: {
      target: PostReactionType
      current: PostReactionType | null
    }) => {
      if (current === target) {
        await request.delete(`/posts/${postId}/reactions/${target}`)
        return
      }
      if (current) {
        await request.delete(`/posts/${postId}/reactions/${current}`)
      }
      await request.post(`/posts/${postId}/reactions`, { type: target })
    },
    onSuccess: async () => {
      await invalidatePostSurfaces(queryClient)
    },
  })
}

export function useRecordPostViewMutation(postId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/posts/${postId}/view`)
    },
  })
}

export function useHidePostMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      postId,
      hidden,
    }: {
      postId: string
      hidden: boolean
    }) => {
      if (hidden) {
        await request.delete(`/posts/${postId}/hide`)
      } else {
        await request.post(`/posts/${postId}/hide`)
      }
    },
    onSuccess: async () => {
      await invalidatePostSurfaces(queryClient)
    },
  })
}

export function useMuteMemberMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.post(`/posts/muted/${userId}`)
    },
    onSuccess: async () => {
      await Promise.all([
        invalidatePostSurfaces(queryClient),
        queryClient.invalidateQueries({ queryKey: [POSTS_MUTED] }),
      ])
    },
  })
}

export function useUnmuteMemberMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.delete(`/posts/muted/${userId}`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [POSTS_MUTED] })
    },
  })
}