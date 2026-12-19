/** Paystack public key for inline checkout (client-only). */
export function getPaystackPublicKey(): string | undefined {
  const environment = process.env.NEXT_PUBLIC_ENVIRONMENT
  const useTestKey =
    environment === 'staging' || environment === 'local'

  return useTestKey
    ? process.env.NEXT_PUBLIC_PAYSTACK_TEST_PUBLIC_KEY
    : process.env.NEXT_PUBLIC_PAYSTACK_LIVE_PUBLIC_KEY
}