'use client'

import {
  NOTIFICATIONS,
  NOTIFICATIONS_UNREAD_COUNT,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { NotificationTabId } from '@/lib/notifications-data'
import {
  normalizeNotificationsPage,
  notificationTypeQueryForTab,
  type NotificationsPage,
} from '@/lib/notifications/normalize'
import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

function patchNotificationsCache(
  queryClient: ReturnType<typeof useQueryClient>,
  patch: (items: NotificationsPage['items']) => NotificationsPage['items'],
) {
  queryClient.setQueriesData<InfiniteData<NotificationsPage>>(
    { queryKey: [NOTIFICATIONS] },
    (old) => {
      if (!old) return old
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          items: patch(page.items),
        })),
      }
    },
  )
}

const PAGE_SIZE = 20

/** Moderator space Overview — recent activity preview */
export const SPACE_NOTIFICATIONS_PREVIEW_LIMIT = 8

export function useSpaceNotificationsPreviewQuery(
  spaceId: string | null,
  enabled = true,
) {
  const request = useRequest()

  return useQuery({
    queryKey: [NOTIFICATIONS, 'space-preview', spaceId],
    enabled: Boolean(spaceId) && enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>('/notifications', {
        params: {
          spaceId,
          limit: SPACE_NOTIFICATIONS_PREVIEW_LIMIT,
        },
      })
      return normalizeNotificationsPage(data)
    },
  })
}

export function useNotificationsInfiniteQuery(tab: NotificationTabId) {
  const request = useRequest()
  const typeFilter = notificationTypeQueryForTab(tab)

  return useInfiniteQuery({
    queryKey: [NOTIFICATIONS, tab],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: PAGE_SIZE }
      if (pageParam) params.cursor = pageParam
      if (typeFilter) params.type = typeFilter

      const { data } = await request.get<unknown>('/notifications', { params })
      return normalizeNotificationsPage(data)
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  })
}

export function useNotificationsUnreadCountQuery() {
  const request = useRequest()

  return useQuery({
    queryKey: [NOTIFICATIONS_UNREAD_COUNT],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/notifications/unread-count')
      const root = data as { unread?: number }
      return typeof root?.unread === 'number' ? root.unread : 0
    },
    refetchInterval: 60_000,
  })
}

export function useMarkNotificationReadMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await request.patch(`/notifications/${id}/read`)
    },
    onMutate: async (id) => {
      patchNotificationsCache(queryClient, (items) =>
        items.map((item) =>
          item.id === id ? { ...item, unread: false } : item,
        ),
      )
      queryClient.setQueryData<number>([NOTIFICATIONS_UNREAD_COUNT], (count) =>
        Math.max(0, (count ?? 0) - 1),
      )
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS] }),
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_UNREAD_COUNT] }),
      ])
    },
  })
}

export function useMarkAllNotificationsReadMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post('/notifications/read-all')
    },
    onMutate: async () => {
      patchNotificationsCache(queryClient, (items) =>
        items.map((item) => ({ ...item, unread: false })),
      )
      queryClient.setQueryData([NOTIFICATIONS_UNREAD_COUNT], 0)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS] }),
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_UNREAD_COUNT] }),
      ])
    },
  })
}