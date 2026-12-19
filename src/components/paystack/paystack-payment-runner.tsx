'use client'

import { useEffect, useRef } from 'react'

import {
  cleanupPaystackDom,
  ensurePaystackReady,
  startPaystackCheckout,
} from '@/lib/paystack/paystack-inline'
import type { PaystackCallbackPayload } from '@/types/paystack'

export type PaystackPaymentRunnerProps = {
  reference: string
  email?: string
  /** Amount in kobo (Paystack expects smallest currency unit). */
  amountKobo: number
  publicKey: string
  onSuccess: (payload: PaystackCallbackPayload) => void
  onClose: () => void
  onReady?: () => void
}

export function PaystackPaymentRunner({
  reference,
  email,
  amountKobo,
  publicKey,
  onSuccess,
  onClose,
  onReady,
}: PaystackPaymentRunnerProps) {
  const launchedReference = useRef<string | null>(null)
  const suppressCloseRef = useRef(false)
  const onSuccessRef = useRef(onSuccess)
  const onCloseRef = useRef(onClose)
  const onReadyRef = useRef(onReady)
  const emailRef = useRef(email)
  const amountRef = useRef(amountKobo)

  onSuccessRef.current = onSuccess
  onCloseRef.current = onClose
  onReadyRef.current = onReady
  emailRef.current = email
  amountRef.current = amountKobo

  useEffect(() => {
    if (!reference || !publicKey) return

    let cancelled = false

    const handleClose = () => {
      if (cancelled || suppressCloseRef.current) return
      onCloseRef.current()
    }

    const launch = async () => {
      if (cancelled || launchedReference.current === reference) return

      try {
        await ensurePaystackReady()
        if (cancelled || launchedReference.current === reference) return

        launchedReference.current = reference
        startPaystackCheckout({
          publicKey,
          email: emailRef.current,
          amount: amountRef.current,
          reference,
          onSuccess: (payload) =>
            onSuccessRef.current(payload as PaystackCallbackPayload),
          onClose: handleClose,
        })

        if (cancelled) {
          cleanupPaystackDom()
          return
        }

        onReadyRef.current?.()
      } catch {
        if (launchedReference.current === reference) {
          launchedReference.current = null
        }
        if (!cancelled && !suppressCloseRef.current) {
          onCloseRef.current()
        }
      }
    }

    void launch()

    return () => {
      cancelled = true
      suppressCloseRef.current = true
      cleanupPaystackDom()
      window.setTimeout(() => {
        suppressCloseRef.current = false
      }, 0)
      if (launchedReference.current === reference) {
        launchedReference.current = null
      }
    }
  }, [reference, publicKey])

  return null
}