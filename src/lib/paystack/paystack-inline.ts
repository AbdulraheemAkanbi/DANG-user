const PAYSTACK_SCRIPT_SRC = 'https://js.paystack.co/v1/inline.js'

declare global {
  interface Window {
    PaystackPop?: {
      setup: (args: Record<string, unknown>) => { openIframe: () => void }
    }
  }
}

let scriptLoadPromise: Promise<void> | null = null

export function unloadPaystackScript() {
  cleanupPaystackDom()
  scriptLoadPromise = null

  if (typeof window === 'undefined') return

  delete window.PaystackPop
  document
    .querySelectorAll(`script[src^="${PAYSTACK_SCRIPT_SRC}"]`)
    .forEach((node) => node.remove())
}

export function loadPaystackScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.PaystackPop) return Promise.resolve()
  if (scriptLoadPromise) return scriptLoadPromise

  scriptLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `${PAYSTACK_SCRIPT_SRC}?t=${Date.now()}`
    script.async = true
    script.onload = () => {
      if (window.PaystackPop) {
        resolve()
        return
      }
      scriptLoadPromise = null
      reject(new Error('Paystack inline script loaded but PaystackPop is missing'))
    }
    script.onerror = () => {
      scriptLoadPromise = null
      script.remove()
      reject(new Error('Paystack script failed'))
    }
    document.body.appendChild(script)
  })

  return scriptLoadPromise
}

export async function ensurePaystackReady() {
  if (typeof window !== 'undefined' && window.PaystackPop) {
    unloadPaystackScript()
  }
  await loadPaystackScript()
  if (!window.PaystackPop) {
    throw new Error('PaystackPop is unavailable')
  }
}

export function cleanupPaystackDom() {
  if (typeof document === 'undefined') return

  document.getElementById('paystack-checkout-background')?.remove()
  document
    .querySelectorAll('iframe[src*="paystack.co"]')
    .forEach((node) => node.remove())
}

export type PaystackCheckoutConfig = {
  publicKey: string
  email?: string
  amount: number
  reference: string
  currency?: string
  onSuccess: (payload: unknown) => void
  onClose: () => void
}

export function startPaystackCheckout(config: PaystackCheckoutConfig): void {
  if (!window.PaystackPop) {
    throw new Error('PaystackPop is unavailable')
  }

  const handler = window.PaystackPop.setup({
    key: config.publicKey,
    email: config.email,
    amount: config.amount,
    ref: config.reference,
    currency: config.currency ?? 'NGN',
    callback: config.onSuccess,
    onClose: config.onClose,
  })

  handler.openIframe()
}