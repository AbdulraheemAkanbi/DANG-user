'use client'

import { useRouter } from 'next/navigation'

import { useStartDmMutation } from '@/app/(app)/chat/api-requests'
import { mutationOnError } from '@/lib/api-error'
import { dmThreadHref } from '@/lib/chat/open-dm'

export function useOpenDm() {
  const router = useRouter()
  const startDm = useStartDmMutation()

  const openDm = (userId: string) => {
    startDm.mutate(userId, {
      onSuccess: (dm) => {
        router.push(dmThreadHref(dm))
      },
      onError: mutationOnError('Could not open chat.'),
    })
  }

  return { openDm, isPending: startDm.isPending }
}