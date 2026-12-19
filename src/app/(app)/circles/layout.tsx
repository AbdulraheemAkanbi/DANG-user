import { ChatStreamProvider } from '@/components/chat/chat-stream-provider'

export default function CirclesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <ChatStreamProvider>{children}</ChatStreamProvider>
}