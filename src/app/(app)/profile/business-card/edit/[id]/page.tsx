import { BusinessCardEditorView } from '@/components/profile/business-card-editor-view'

type PageProps = {
  params: { id: string }
}

export default function EditBusinessCardPage({ params }: PageProps) {
  return <BusinessCardEditorView businessId={params.id} />
}