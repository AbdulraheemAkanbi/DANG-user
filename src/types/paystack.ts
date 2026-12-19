/** Payload from Paystack inline `callback` (subset we rely on). */
export type PaystackCallbackPayload = {
  reference?: string
  trans?: string
  status?: string
  message?: string
  transaction?: string
  [key: string]: unknown
}