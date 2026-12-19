'use client'

import * as React from 'react'

import {
  useEventRsvpMutation,
  type RsvpPayload,
} from '@/app/events/api-requests'
import { usePaystackRunner } from '@/hooks/use-paystack-runner'
import { handleApiError } from '@/lib/api-error'
import type { EventRsvpResult } from '@/lib/events/normalize'

export type UseEventRsvpCheckoutOptions = {
  payerEmail?: string
}

export function useEventRsvpCheckout(
  eventId: string,
  options: UseEventRsvpCheckoutOptions = {},
) {
  const rsvp = useEventRsvpMutation(eventId)
  const pendingRef = React.useRef<{ onSuccess: () => void } | null>(null)

  const paystack = usePaystackRunner({
    email: options.payerEmail,
    closeTiming: 'onSuccess',
    onSuccess: () => {
      pendingRef.current?.onSuccess()
      pendingRef.current = null
    },
    onClose: ({ succeeded }) => {
      if (!succeeded) pendingRef.current = null
    },
  })

  const submitRsvp = React.useCallback(
    async (payload: RsvpPayload, onSuccess: (result: EventRsvpResult) => void) => {
      try {
        const result = await rsvp.mutateAsync(payload)

        if (result.checkoutUrl && !result.reference) {
          window.location.href = result.checkoutUrl
          return
        }

        if (result.reference && result.amountNgn > 0) {
          if (!paystack.hasPublicKey) {
            handleApiError(new Error('Paystack is not configured'), {
              fallback: 'Payments are not configured yet.',
            })
            return
          }
          pendingRef.current = {
            onSuccess: () => onSuccess(result),
          }
          const launched = paystack.launch(result.reference, result.amountNgn)
          if (!launched) {
            pendingRef.current = null
            handleApiError(new Error('Paystack launch failed'), {
              fallback: 'Could not open Paystack. Try again.',
            })
          }
          return
        }

        onSuccess(result)
      } catch (error) {
        handleApiError(error, {
          fallback: 'Could not complete RSVP. Try again.',
        })
      }
    },
    [paystack, rsvp],
  )

  return {
    submitRsvp,
    paystackRunner: paystack.paystackRunner,
    isBusy: rsvp.isPending || paystack.isPaystackActive,
    hasPublicKey: paystack.hasPublicKey,
  }
}