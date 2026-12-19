import { ChatPersonalLayout } from '@/components/chat/chat-personal-layout'
import { ChatStreamProvider } from '@/components/chat/chat-stream-provider'

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ChatStreamProvider>
      <ChatPersonalLayout>{children}</ChatPersonalLayout>
    </ChatStreamProvider>
  )
}