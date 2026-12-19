'use client'

import * as React from 'react'

import { PaystackPaymentRunner } from '@/components/paystack/paystack-payment-runner'
import { unloadPaystackScript } from '@/lib/paystack/paystack-inline'
import { getPaystackPublicKey } from '@/lib/paystack/public-key'
import type { PaystackCallbackPayload } from '@/types/paystack'

export type PaystackCloseDetail = {
  userCancelled: boolean
  succeeded: boolean
}

export type UsePaystackRunnerOptions = {
  email?: string
  /** Default charge in naira when `launch` omits amount. */
  defaultAmountNgn?: number
  closeTiming?: 'onSuccess' | 'onClose'
  onSuccess?: (payload: PaystackCallbackPayload) => void
  onClose?: (detail: PaystackCloseDetail) => void
  onReady?: () => void
}

export function usePaystackRunner(options: UsePaystackRunnerOptions = {}) {
  const {
    email,
    defaultAmountNgn = 0,
    closeTiming = 'onSuccess',
    onSuccess,
    onClose,
    onReady,
  } = options

  const [session, setSession] = React.useState<{
    reference: string
    amountNgn: number
  } | null>(null)
  const [attempt, setAttempt] = React.useState(0)
  const succeededRef = React.useRef(false)
  const openedRef = React.useRef(false)
  const closingRef = React.useRef(false)

  const onSuccessRef = React.useRef(onSuccess)
  const onCloseRef = React.useRef(onClose)
  const onReadyRef = React.useRef(onReady)
  onSuccessRef.current = onSuccess
  onCloseRef.current = onClose
  onReadyRef.current = onReady

  const publicKey = getPaystackPublicKey()

  const reset = React.useCallback(() => {
    succeededRef.current = false
    openedRef.current = false
    closingRef.current = false
    unloadPaystackScript()
    setSession(null)
  }, [])

  const launch = React.useCallback(
    (reference: string, amountNgn?: number) => {
      if (!publicKey) return false

      succeededRef.current = false
      openedRef.current = false
      closingRef.current = false
      setAttempt((n) => n + 1)
      setSession({
        reference,
        amountNgn: amountNgn ?? defaultAmountNgn,
      })
      return true
    },
    [defaultAmountNgn, publicKey],
  )

  const handleSuccess = React.useCallback(
    (payload: PaystackCallbackPayload) => {
      succeededRef.current = true
      onSuccessRef.current?.(payload)

      if (closeTiming === 'onSuccess') {
        setSession(null)
      }
    },
    [closeTiming],
  )

  const handleReady = React.useCallback(() => {
    openedRef.current = true
    onReadyRef.current?.()
  }, [])

  const handleClose = React.useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true

    const succeeded = succeededRef.current
    const wasOpened = openedRef.current
    succeededRef.current = false
    openedRef.current = false
    unloadPaystackScript()
    setSession(null)
    onCloseRef.current?.({
      userCancelled: wasOpened && !succeeded,
      succeeded,
    })
  }, [])

  const paystackRunner = React.useMemo(() => {
    if (!session?.reference || !publicKey) return null

    return React.createElement(PaystackPaymentRunner, {
      key: `${attempt}-${session.reference}`,
      reference: session.reference,
      email,
      amountKobo: Math.round(session.amountNgn * 100),
      publicKey,
      onSuccess: handleSuccess,
      onClose: handleClose,
      onReady: handleReady,
    })
  }, [
    attempt,
    email,
    handleClose,
    handleReady,
    handleSuccess,
    publicKey,
    session?.amountNgn,
    session?.reference,
  ])

  return {
    paystackRunner,
    isPaystackActive: Boolean(session?.reference),
    launch,
    reset,
    hasPublicKey: Boolean(publicKey),
  }
}