import { ChatCirclesLayout } from '@/components/chat/chat-circles-layout'
import { ChatStreamProvider } from '@/components/chat/chat-stream-provider'

export default function CirclesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ChatStreamProvider>
      <ChatCirclesLayout>{children}</ChatCirclesLayout>
    </ChatStreamProvider>
  )
}