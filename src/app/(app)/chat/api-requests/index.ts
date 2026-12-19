'use client'

import {
  CHAT_CALLS,
  CHAT_STARRED,
  CHAT_TOKEN,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type {
  ChatCallCredentials,
  ChatCallsPage,
  ChatTokenResponse,
  CreateGroupChatBody,
  CreateGroupChatResponse,
  StartDmResponse,
  StarredChatItem,
} from '@/lib/chat/api-types'
import {
  normalizeCallCredentials,
  normalizeChatCallsPage,
  normalizeChatTokenResponse,
  normalizeCreateGroupResponse,
  normalizeStarredChats,
  normalizeStartDmResponse,
} from '@/lib/chat/normalize'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

function unwrapEnvelope(data: unknown) {
  return data && typeof data === 'object' && 'data' in (data as object)
    ? (data as { data: unknown }).data
    : data
}

export function useChatTokenQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [CHAT_TOKEN],
    queryFn: async () => {
      const { data } = await request.post<unknown>('/chat/token', {})
      const token: ChatTokenResponse = normalizeChatTokenResponse(data)
      if (!token.token || !token.apiKey || !token.userId) {
        throw new Error('Invalid chat token response')
      }
      return token
    },
    enabled,
    staleTime: 10 * 60_000,
    retry: 1,
  })
}

export function useCreateGroupChatMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: CreateGroupChatBody) => {
      const { data } = await request.post<unknown>('/chat/groups', body)
      const out: CreateGroupChatResponse = normalizeCreateGroupResponse(data)
      if (!out.channelId) {
        throw new Error('Group was created but the chat could not be opened.')
      }
      return out
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [CHAT_TOKEN] })
    },
  })
}

export function useStartDmMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await request.post<unknown>(
        `/chat/dm/${encodeURIComponent(userId)}`,
        {},
      )
      return normalizeStartDmResponse(data)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [CHAT_TOKEN] })
    },
  })
}

export function useChatCallsInfiniteQuery(options?: {
  channelId?: string
  limit?: number
  enabled?: boolean
}) {
  const request = useRequest()
  const limit = options?.limit ?? 20
  const channelId = options?.channelId

  return useInfiniteQuery({
    queryKey: [CHAT_CALLS, channelId ?? 'all', limit],
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit }
      if (channelId) params.channelId = channelId
      if (pageParam) params.cursor = pageParam
      const { data } = await request.get<unknown>('/chat/calls', { params })
      return normalizeChatCallsPage(unwrapEnvelope(data))
    },
    initialPageParam: null as string | null,
    getNextPageParam: (last) => (last.hasNext ? last.nextCursor : undefined),
    enabled: options?.enabled ?? true,
  })
}

export function useStarredChatsQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [CHAT_STARRED],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/chat/starred')
      return normalizeStarredChats(unwrapEnvelope(data))
    },
    enabled,
  })
}

export function useStartChatCallMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (channelId: string) => {
      const { data } = await request.post<unknown>(
        `/chat/${encodeURIComponent(channelId)}/call`,
        {},
      )
      return normalizeCallCredentials(data)
    },
  })
}

export function useJoinChatCallMutation() {
  const request = useRequest()

  return useMutation({
    mutationFn: async (channelId: string) => {
      const { data } = await request.post<unknown>(
        `/chat/${encodeURIComponent(channelId)}/call/join`,
        {},
      )
      return normalizeCallCredentials(data)
    },
  })
}

export function useEndChatCallMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (channelId: string) => {
      await request.delete(
        `/chat/${encodeURIComponent(channelId)}/call`,
      )
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [CHAT_CALLS] })
    },
  })
}

export function useStarChatMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      channelId,
      starred,
    }: {
      channelId: string
      starred: boolean
    }) => {
      if (starred) {
        await request.put(`/chat/${encodeURIComponent(channelId)}/star`, {})
      } else {
        await request.delete(`/chat/${encodeURIComponent(channelId)}/star`)
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [CHAT_STARRED] })
    },
  })
}

export type { ChatTokenResponse, StartDmResponse, ChatCallsPage, StarredChatItem, ChatCallCredentials }