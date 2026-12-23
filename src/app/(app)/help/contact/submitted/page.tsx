import { HelpSubmittedView } from '@/components/help/help-submitted-view'

type PageProps = {
  searchParams: Promise<{ ref?: string; id?: string }>
}

export default async function HelpContactSubmittedPage({
  searchParams,
}: PageProps) {
  const { ref, id } = await searchParams
  return <HelpSubmittedView reference={ref} ticketId={id} />
}