import { HelpRequestChatView } from '@/components/help/help-request-chat-view'

type PageProps = { params: Promise<{ id: string }> }

export default async function HelpRequestChatPage({ params }: PageProps) {
  const { id } = await params
  return <HelpRequestChatView ticketId={id} />
}