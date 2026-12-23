import { HelpTopicView } from '@/components/help/help-topic-view'

type PageProps = { params: Promise<{ categoryId: string }> }

export default async function HelpTopicPage({ params }: PageProps) {
  const { categoryId } = await params
  return <HelpTopicView categoryId={categoryId} />
}