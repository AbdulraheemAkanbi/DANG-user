import { HelpRequestDetailView } from '@/components/help/help-request-detail-view'

type PageProps = { params: Promise<{ id: string }> }

export default async function HelpRequestDetailPage({ params }: PageProps) {
  const { id } = await params
  return <HelpRequestDetailView ticketId={id} />
}