'use client'

import * as React from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { AUTH_SESSION } from '@/constant/api-constant'
import {
  hasAccessToken,
  subscribeAuthTokens,
  syncAuthTokensFromCookies,
} from '@/lib/auth/token-store'

type AuthSessionContextValue = {
  hasAccessToken: boolean
  sessionVersion: number
}

const AuthSessionContext = React.createContext<AuthSessionContextValue>({
  hasAccessToken: false,
  sessionVersion: 0,
})

export function useAuthSessionContext() {
  return React.useContext(AuthSessionContext)
}

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const queryClient = useQueryClient()
  const [sessionVersion, setSessionVersion] = React.useState(0)

  React.useLayoutEffect(() => {
    syncAuthTokensFromCookies()
    setSessionVersion((v) => v + 1)
  }, [])

  React.useEffect(() => {
    return subscribeAuthTokens(() => {
      setSessionVersion((v) => v + 1)
      if (hasAccessToken()) {
        void queryClient.invalidateQueries({ queryKey: [AUTH_SESSION] })
      } else {
        queryClient.removeQueries({ queryKey: [AUTH_SESSION] })
      }
    })
  }, [queryClient])

  const value = React.useMemo(
    () => ({
      hasAccessToken: hasAccessToken(),
      sessionVersion,
    }),
    [sessionVersion],
  )

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  )
}