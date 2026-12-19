'use client'

import * as React from 'react'

import { useInitializeSubscriptionMutation } from '@/app/payments/api-requests/subscriptions'
import { AUTH_SESSION } from '@/constant/api-constant'
import { usePaystackRunner } from '@/hooks/use-paystack-runner'
import { handleApiError } from '@/lib/api-error'
import type { BillingInterval, MembershipPlanId } from '@/lib/auth/membership-plans'
import {
  billingIntervalToCycle,
  normalizeSubscriptionCheckout,
} from '@/lib/payments/subscription-checkout'
import { planAmountNgn, type SubscriptionPlanOption } from '@/lib/payments/tiers'
import { useQueryClient } from '@tanstack/react-query'

export type UseMembershipPlanCheckoutOptions = {
  payerEmail?: string
  onPaid: (planId: MembershipPlanId) => void
}

export function useMembershipPlanCheckout({
  payerEmail,
  onPaid,
}: UseMembershipPlanCheckoutOptions) {
  const queryClient = useQueryClient()
  const initialize = useInitializeSubscriptionMutation()
  const pendingPlanRef = React.useRef<MembershipPlanId | null>(null)
  const onPaidRef = React.useRef(onPaid)
  onPaidRef.current = onPaid

  const paystack = usePaystackRunner({
    email: payerEmail,
    closeTiming: 'onSuccess',
    onSuccess: async () => {
      const planId = pendingPlanRef.current
      pendingPlanRef.current = null
      await queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
      if (planId) {
        onPaidRef.current(planId)
      }
    },
    onClose: ({ succeeded }) => {
      if (!succeeded) {
        pendingPlanRef.current = null
      }
    },
  })

  const startCheckout = React.useCallback(
    async (plan: SubscriptionPlanOption, billing: BillingInterval) => {
      if (!paystack.hasPublicKey) {
        handleApiError(new Error('Paystack is not configured'), {
          fallback:
            'Payments are not configured yet. Add your Paystack public key to the environment.',
        })
        return
      }

      const fallbackAmount = planAmountNgn(plan, billing)

      try {
        const raw = await initialize.mutateAsync({
          provider: 'PAYSTACK',
          billingCycle: billingIntervalToCycle(billing),
          currency: 'NGN',
          planId: plan.apiPlanId,
          tier: plan.tier,
        })

        const checkout = normalizeSubscriptionCheckout(raw)
        if (!checkout?.reference) {
          handleApiError(new Error('Missing payment reference'), {
            fallback: 'Could not start checkout. Try again.',
          })
          return
        }

        const amountNgn =
          checkout.amountNgn > 0 ? checkout.amountNgn : fallbackAmount

        pendingPlanRef.current = plan.membershipPlanId
        const launched = paystack.launch(checkout.reference, amountNgn)
        if (!launched) {
          pendingPlanRef.current = null
          handleApiError(new Error('Paystack launch failed'), {
            fallback: 'Could not open Paystack. Try again.',
          })
        }
      } catch (error) {
        pendingPlanRef.current = null
        handleApiError(error, {
          fallback: 'Could not start subscription checkout. Try again.',
        })
      }
    },
    [initialize, paystack],
  )

  const isLoading = initialize.isPending
  const isBusy = isLoading || paystack.isPaystackActive

  return {
    startCheckout,
    paystackRunner: paystack.paystackRunner,
    isPaystackActive: paystack.isPaystackActive,
    isLoading: isBusy,
    hasPublicKey: paystack.hasPublicKey,
  }
}