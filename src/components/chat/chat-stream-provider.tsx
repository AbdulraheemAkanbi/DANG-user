'use client'

import * as React from 'react'
import type { StreamChat } from 'stream-chat'
import { Chat as StreamChatUi, Streami18n } from 'stream-chat-react'

import { useChatTokenQuery } from '@/app/(app)/chat/api-requests'
import { useAuthSessionContext } from '@/components/auth/auth-session-provider'
import { EmptyState } from '@/components/ui/empty-state'
import { getApiErrorMessage } from '@/lib/api-error'
import { Loader2, WifiOff } from 'lucide-react'
import { StreamChat as StreamChatClient } from 'stream-chat'

import 'stream-chat-react/dist/css/index.css'

type ChatStreamContextValue = {
  client: StreamChat | null
  userId: string | null
  readReceipts: boolean
  showOnlineStatus: boolean
}

const ChatStreamContext = React.createContext<ChatStreamContextValue>({
  client: null,
  userId: null,
  readReceipts: true,
  showOnlineStatus: true,
})

const i18nInstance = new Streami18n({ language: 'en' })

export function useChatStream() {
  return React.useContext(ChatStreamContext)
}

type ChatStreamRootProviderProps = {
  children: React.ReactNode
}

/** App-wide Stream connection (sidebar unread, chat). Does not block the shell. */
export function ChatStreamRootProvider({ children }: ChatStreamRootProviderProps) {
  const { hasAccessToken } = useAuthSessionContext()
  const tokenQuery = useChatTokenQuery(hasAccessToken)
  const [client, setClient] = React.useState<StreamChat | null>(null)

  const userId = tokenQuery.data?.userId ?? null
  const readReceipts = tokenQuery.data?.readReceipts ?? true
  const showOnlineStatus = tokenQuery.data?.showOnlineStatus ?? true

  React.useEffect(() => {
    if (!hasAccessToken || !tokenQuery.data) {
      setClient(null)
      return undefined
    }

    let cancelled = false
    const { apiKey, token, userId: uid } = tokenQuery.data
    const chatClient = StreamChatClient.getInstance(apiKey)

    chatClient
      .connectUser({ id: uid }, token)
      .then(() => {
        if (!cancelled) setClient(chatClient)
      })
      .catch(() => {
        if (!cancelled) setClient(null)
      })

    return () => {
      cancelled = true
      chatClient.disconnectUser().catch(() => {})
      setClient(null)
    }
  }, [hasAccessToken, tokenQuery.data])

  const ctx = React.useMemo(
    () => ({
      client,
      userId: client ? userId : null,
      readReceipts,
      showOnlineStatus,
    }),
    [client, userId, readReceipts, showOnlineStatus],
  )

  return (
    <ChatStreamContext.Provider value={ctx}>{children}</ChatStreamContext.Provider>
  )
}

export function ChatStreamProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { client } = useChatStream()
  const tokenQuery = useChatTokenQuery()

  if (tokenQuery.isPending) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary-500" />
      </div>
    )
  }

  if (tokenQuery.isError) {
    return (
      <EmptyState
        compact
        icon={WifiOff}
        title="Chat unavailable"
        description={getApiErrorMessage(
          tokenQuery.error,
          'Sign in again or try later.',
        )}
      />
    )
  }

  if (!client) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary-500" />
      </div>
    )
  }

  return (
    <StreamChatUi client={client} i18nInstance={i18nInstance} theme="str-chat__theme-light">
      <div className="dang-stream-chat h-full min-h-0 [&_.str-chat]:!h-full">
        {children}
      </div>
    </StreamChatUi>
  )
}