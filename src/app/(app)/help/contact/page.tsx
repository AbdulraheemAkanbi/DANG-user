import { Suspense } from 'react'

import { HelpContactView } from '@/components/help/help-contact-view'

export default function HelpContactPage() {
  return (
    <Suspense fallback={null}>
      <HelpContactView />
    </Suspense>
  )
}