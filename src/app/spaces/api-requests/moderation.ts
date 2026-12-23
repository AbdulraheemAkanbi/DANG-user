'use client'

import {
  SPACE_DETAIL,
  SPACE_PENDING_POSTS,
  SPACE_MEMBERS,
  SPACE_MEETINGS,
  SPACE_POSTS,
  USERS_MEMBER_SEARCH,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import { normalizeSpaceMembersPage } from '@/lib/spaces/normalize'
import { normalizeSpacePendingPostsPage } from '@/lib/spaces/pending-posts-normalize'
import { extractMemberList } from '@/lib/sisters/normalize'
import type { SisterProfile } from '@/lib/sisters-data'
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

const PENDING_PAGE_SIZE = 15

export function useSpacePendingPostsInfiniteQuery(
  spaceId: string | null,
  enabled = true,
) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [SPACE_PENDING_POSTS, spaceId],
    enabled: Boolean(spaceId) && enabled,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: PENDING_PAGE_SIZE,
      }
      if (pageParam) params.cursor = pageParam
      const { data } = await request.get<unknown>(
        `/posts/space/${spaceId}/pending`,
        { params },
      )
      return normalizeSpacePendingPostsPage(data)
    },
    getNextPageParam: (last) =>
      last.hasNext && last.nextCursor ? last.nextCursor : undefined,
  })
}

function invalidateModerationQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  spaceId: string,
  postId?: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: [SPACE_PENDING_POSTS, spaceId] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_DETAIL, spaceId] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] }),
    postId
      ? queryClient.invalidateQueries({ queryKey: ['FEED_POST', postId] })
      : Promise.resolve(),
  ])
}

export function useApproveSpacePostMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (postId: string) => {
      await request.patch(`/posts/${postId}/approve`)
    },
    onSuccess: async (_, postId) => {
      await invalidateModerationQueries(queryClient, spaceId, postId)
    },
  })
}

export function useRejectSpacePostMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: { postId: string; reason: string }) => {
      await request.patch(`/posts/${payload.postId}/reject`, {
        reason: payload.reason,
      })
    },
    onSuccess: async (_, payload) => {
      await invalidateModerationQueries(queryClient, spaceId, payload.postId)
    },
  })
}

export function usePinSpacePostMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (postId: string) => {
      await request.patch(`/posts/${postId}/pin`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] })
    },
  })
}

export function useUnpinSpacePostMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (postId: string) => {
      await request.patch(`/posts/${postId}/unpin`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] })
    },
  })
}

export function useRemoveSpacePostMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: {
      postId: string
      reason: string
      memberMessage?: string
    }) => {
      await request.post(`/posts/${payload.postId}/remove`, {
        reason: payload.reason,
        ...(payload.memberMessage?.trim()
          ? { memberMessage: payload.memberMessage.trim() }
          : {}),
      })
    },
    onSuccess: async (_, payload) => {
      await invalidateModerationQueries(queryClient, spaceId, payload.postId)
    },
  })
}

export function useSpaceBlockMemberMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      await request.post(`/spaces/${spaceId}/members/${userId}/block`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_MEMBERS, spaceId] })
      await queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] })
    },
  })
}

export function useInviteSpaceMemberMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userIds: string[]) => {
      if (userIds.length < 1) return
      await request.post(`/spaces/${spaceId}/invite`, { userIds })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_MEMBERS, spaceId] })
      await queryClient.invalidateQueries({ queryKey: [SPACE_DETAIL, spaceId] })
    },
  })
}

export function useSpaceMemberRoleMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: {
      memberId: string
      role: 'MODERATOR' | 'MEMBER'
    }) => {
      await request.patch(
        `/spaces/${spaceId}/members/${payload.memberId}/role`,
        { role: payload.role },
      )
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_MEMBERS, spaceId] })
      await queryClient.invalidateQueries({ queryKey: [SPACE_DETAIL, spaceId] })
    },
  })
}

export type StartLiveRoomPayload = {
  title: string
  description?: string
  startsAt?: string
  durationMinutes?: number
  timezone?: string
  speakerIds?: string[]
  notifyMembers?: boolean
  recordSession?: boolean
}

export function useStartSpaceLiveRoomMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: StartLiveRoomPayload) => {
      const { data } = await request.post<unknown>(
        `/spaces/${spaceId}/live-rooms`,
        body,
      )
      return data
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_MEETINGS, spaceId] })
      await queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] })
    },
  })
}

export const MEMBER_PICKER_PAGE_SIZE = 20

type MemberSearchPage = {
  items: SisterProfile[]
  page: number
  hasNext: boolean
}

function normalizeUserSearchPage(
  raw: unknown,
  page: number,
  pageSize: number,
): MemberSearchPage {
  const root =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const data = root?.data
  const nested =
    data && typeof data === 'object' ? (data as Record<string, unknown>) : root
  const items = extractMemberList(raw) as SisterProfile[]
  const hasNextExplicit =
    nested && typeof nested === 'object'
      ? Boolean(
        nested.hasNext === true
        || (typeof nested.hasNext === 'string' && nested.hasNext === 'true'),
      )
      : false
  const hasNext =
    hasNextExplicit
    || items.length >= pageSize

  return { items, page, hasNext }
}

/** Global member search for inviting people into a space (paged). */
export function useMemberSearchInfiniteQuery(query: string, enabled: boolean) {
  const request = useRequest()
  const q = query.trim()

  return useInfiniteQuery({
    queryKey: [USERS_MEMBER_SEARCH, 'infinite', q],
    enabled: enabled && q.length >= 1,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 1
      const { data } = await request.get<unknown>('/users/search', {
        params: {
          q,
          page,
          pageSize: MEMBER_PICKER_PAGE_SIZE,
        },
      })
      return normalizeUserSearchPage(data, page, MEMBER_PICKER_PAGE_SIZE)
    },
    getNextPageParam: (last) => (last.hasNext ? last.page + 1 : undefined),
  })
}

/** Space roster for speakers / promote-to-moderator (cursor paged). */
export function useSpaceMembersPickerInfiniteQuery(
  spaceId: string | null,
  options: {
    enabled?: boolean
    q?: string
    /** API `role` filter — e.g. MEMBER for non-moderators only */
    role?: 'MEMBER' | 'MODERATOR'
  } = {},
) {
  const request = useRequest()
  const q = options.q?.trim() ?? ''
  const enabled = Boolean(spaceId) && (options.enabled ?? true)

  return useInfiniteQuery({
    queryKey: [SPACE_MEMBERS, spaceId, 'picker', q, options.role ?? 'all'],
    enabled,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = {
        limit: MEMBER_PICKER_PAGE_SIZE,
      }
      if (pageParam) params.cursor = pageParam
      if (q) params.q = q
      if (options.role) params.role = options.role

      const { data } = await request.get<unknown>(
        `/spaces/${spaceId}/members`,
        { params },
      )
      return normalizeSpaceMembersPage(data)
    },
    getNextPageParam: (last) =>
      last.hasNext && last.nextCursor ? last.nextCursor : undefined,
  })
}
