import axios from 'axios'
import { toast } from 'sonner'

type ApiErrorBody = {
  message?: string | string[]
  error?: string
  statusCode?: number
}

/** Read a human-readable message from axios / API errors. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined
    if (data?.message) {
      if (Array.isArray(data.message)) {
        const joined = data.message.filter(Boolean).join(' ')
        if (joined.trim()) return joined.trim()
      } else if (typeof data.message === 'string' && data.message.trim()) {
        return data.message.trim()
      }
    }
    if (typeof data?.error === 'string' && data.error.trim()) {
      return data.error.trim()
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message.trim()
  }

  return fallback
}

type HandleApiErrorOptions = {
  fallback: string
  /** Also set inline form / panel error text */
  setError?: (message: string) => void
  /** Show sonner toast (default true) */
  toast?: boolean
}

/**
 * Parse API error, optionally set inline state, and show a toast.
 * Use in catch blocks after mutateAsync / failed user actions.
 */
export function handleApiError(
  error: unknown,
  options: HandleApiErrorOptions,
): string {
  const message = getApiErrorMessage(error, options.fallback)
  options.setError?.(message)
  if (options.toast !== false) {
    toast.error(message)
  }
  return message
}

/** Toast only — e.g. mutation `onError` without inline state */
export function toastApiError(error: unknown, fallback: string): string {
  return handleApiError(error, { fallback })
}

/** React Query mutation helper */
export function mutationOnError(fallback: string) {
  return (error: unknown) => {
    toastApiError(error, fallback)
  }
}