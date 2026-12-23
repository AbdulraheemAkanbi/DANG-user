'use client'

import {
  SPACE_DETAIL,
  SPACE_MEETINGS,
  SPACE_MEMBERS,
  SPACE_POSTS,
  SPACES_LIST,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeSpaceDetail,
  normalizeSpaceListPage,
  normalizeSpaceMeetingsPage,
  normalizeSpaceMembersPage,
  normalizeSpacePostsPage,
  normalizeSpaceRules,
  spacePostsQueryParams,
  spacesCategoryParam,
  spacesListTabParam,
  type SpaceListTab,
} from '@/lib/spaces/normalize'
import { normalizeLiveJoinCredentials } from '@/lib/live-session/join-credentials'
import { normalizeRaisedHands } from '@/lib/live-session/hands-normalize'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export type SpacesListFilters = {
  tab?: SpaceListTab
  category?: string
  q?: string
  type?: string
  sort?: string
  page?: number
  pageSize?: number
}

const MEMBERS_PAGE_SIZE = 5
const POSTS_PAGE_SIZE = 20
export const SPACES_LIST_DEFAULT_PAGE_SIZE = 15

export function useSpacesListQuery(filters: SpacesListFilters = {}) {
  const request = useRequest()
  const tab = filters.tab ?? 'discover'
  const page = filters.page ?? 1
  const pageSize = filters.pageSize ?? SPACES_LIST_DEFAULT_PAGE_SIZE

  return useQuery({
    queryKey: [SPACES_LIST, filters],
    queryFn: async () => {
      const params: Record<string, string | number> = {
        page,
        pageSize,
      }
      const tabParam = spacesListTabParam(tab)
      if (tabParam) params.tab = tabParam
      const category = spacesCategoryParam(filters.category ?? 'All')
      if (category) params.category = category
      if (filters.q?.trim()) params.q = filters.q.trim()
      if (filters.type) params.type = filters.type
      if (filters.sort) params.sort = filters.sort

      const { data } = await request.get<unknown>('/spaces', { params })
      return normalizeSpaceListPage(data)
    },
  })
}

export function useSpaceDetailQuery(spaceId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [SPACE_DETAIL, spaceId],
    enabled: Boolean(spaceId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/spaces/${spaceId}`)
      const detail = normalizeSpaceDetail(data)
      if (!detail) throw new Error('Space not found')
      return detail
    },
  })
}

export function useSpaceRulesQuery(spaceId: string | null, enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [SPACE_DETAIL, spaceId, 'rules'],
    enabled: Boolean(spaceId) && enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/spaces/${spaceId}/rules`)
      return normalizeSpaceRules(data)
    },
  })
}

export function useSpaceMembersInfiniteQuery(spaceId: string | null) {
  const request = useRequest()

  return useInfiniteQuery({
    queryKey: [SPACE_MEMBERS, spaceId],
    enabled: Boolean(spaceId),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: MEMBERS_PAGE_SIZE }
      if (pageParam) params.cursor = pageParam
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

export function useSpacePostsInfiniteQuery(
  spaceId: string | null,
  feedTab: string,
) {
  const request = useRequest()
  const feedParams = spacePostsQueryParams(feedTab)

  return useInfiniteQuery({
    queryKey: [SPACE_POSTS, spaceId, feedTab],
    enabled: Boolean(spaceId),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: POSTS_PAGE_SIZE }
      if (pageParam) params.cursor = pageParam
      if (feedParams.sort) params.sort = feedParams.sort
      if (feedParams.tab) params.tab = feedParams.tab

      const { data } = await request.get<unknown>(
        `/posts/space/${spaceId}`,
        { params },
      )
      return normalizeSpacePostsPage(data)
    },
    getNextPageParam: (last) =>
      last.hasNext && last.nextCursor ? last.nextCursor : undefined,
  })
}

export type SpaceMeetingsTab = 'upcoming' | 'past'

export function useSpaceMeetingsQuery(
  spaceId: string | null,
  tab: SpaceMeetingsTab = 'upcoming',
  enabled = true,
) {
  const request = useRequest()

  return useQuery({
    queryKey: [SPACE_MEETINGS, spaceId, tab],
    enabled: Boolean(spaceId) && enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/spaces/${spaceId}/meetings`,
        { params: { tab } },
      )
      return normalizeSpaceMeetingsPage(data)
    },
  })
}

export function useSpaceMeetingJoinMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (eventId: string) => {
      const { data } = await request.post<unknown>(
        `/spaces/${spaceId}/meetings/${eventId}/join`,
      )
      const creds = normalizeLiveJoinCredentials(data)
      if (!creds) {
        throw new Error("Couldn't join this live room.")
      }
      return creds
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [SPACE_MEETINGS, spaceId] }),
        queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] }),
      ])
    },
  })
}

export function useEndSpaceLiveRoomMutation(spaceId: string, eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      await request.post(
        `/spaces/${spaceId}/live-rooms/${eventId}/end`,
      )
    },
  })
}

export function useSpaceLiveHandMutation(spaceId: string, eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async (raised: boolean) => {
      if (raised) {
        await request.post(`/spaces/${spaceId}/live-rooms/${eventId}/hand`)
      } else {
        await request.delete(`/spaces/${spaceId}/live-rooms/${eventId}/hand`)
      }
    },
  })
}

export function useSpaceLiveHandsQuery(
  spaceId: string,
  eventId: string,
  enabled = false,
) {
  const request = useRequest()

  return useQuery({
    queryKey: ['SPACE_LIVE_HANDS', spaceId, eventId],
    enabled: Boolean(spaceId && eventId) && enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/spaces/${spaceId}/live-rooms/${eventId}/hands`,
      )
      return normalizeRaisedHands(data)
    },
    refetchInterval: enabled ? 8_000 : false,
  })
}

export function useSpaceLiveSpeakerMutation(spaceId: string, eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async (action: { userId: string; invite: boolean }) => {
      const path = `/spaces/${spaceId}/live-rooms/${eventId}/speakers/${action.userId}`
      if (action.invite) {
        await request.post(path)
      } else {
        await request.delete(path)
      }
    },
  })
}

export function useSpaceMeetingRemindMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (eventId: string) => {
      await request.post(`/spaces/${spaceId}/meetings/${eventId}/remind`)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [SPACE_MEETINGS, spaceId] })
    },
  })
}

function invalidateSpaceQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  spaceId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: [SPACE_DETAIL, spaceId] }),
    queryClient.invalidateQueries({ queryKey: [SPACES_LIST] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_MEMBERS, spaceId] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_POSTS, spaceId] }),
    queryClient.invalidateQueries({ queryKey: [SPACE_MEETINGS, spaceId] }),
  ])
}

export function useJoinSpaceMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/spaces/${spaceId}/join`)
    },
    onSuccess: () => invalidateSpaceQueries(queryClient, spaceId),
  })
}

export function useApplySpaceMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/spaces/${spaceId}/apply`)
    },
    onSuccess: () => invalidateSpaceQueries(queryClient, spaceId),
  })
}

export function useAcceptSpaceGuidelinesMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/spaces/${spaceId}/guidelines/accept`)
    },
    onSuccess: () => invalidateSpaceQueries(queryClient, spaceId),
  })
}

export {
  useApproveSpacePostMutation,
  useInviteSpaceMemberMutation,
  useMemberSearchInfiniteQuery,
  useSpaceMembersPickerInfiniteQuery,
  MEMBER_PICKER_PAGE_SIZE,
  usePinSpacePostMutation,
  useRejectSpacePostMutation,
  useRemoveSpacePostMutation,
  useSpaceBlockMemberMutation,
  useSpaceMemberRoleMutation,
  useSpacePendingPostsInfiniteQuery,
  useStartSpaceLiveRoomMutation,
  useUnpinSpacePostMutation,
} from '@/app/spaces/api-requests/moderation'
export type { StartLiveRoomPayload } from '@/app/spaces/api-requests/moderation'

export function useLeaveSpaceMutation(spaceId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.delete(`/spaces/${spaceId}/members/me`)
    },
    onSuccess: () => invalidateSpaceQueries(queryClient, spaceId),
  })
}