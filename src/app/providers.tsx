'use client'

import { GoogleProvider } from '@/app/google-provider'
import QueryProvider from '@/app/query-provider'
import { AuthSessionProvider } from '@/components/auth/auth-session-provider'
import { Toaster } from '@/components/ui/sonner'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <GoogleProvider>
      <QueryProvider>
        <AuthSessionProvider>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </AuthSessionProvider>
      </QueryProvider>
    </GoogleProvider>
  )
}