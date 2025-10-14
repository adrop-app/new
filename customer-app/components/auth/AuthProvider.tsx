"use client"

import React, { useEffect, createContext, useContext } from 'react'
import { useAuthStore } from '@/stores/auth-store'

interface AuthContextType {
  initialized: boolean
}

const AuthContext = createContext<AuthContextType>({ initialized: false })

export const useAuthContext = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initialized, setInitialized] = React.useState(false)
  const fetchUser = useAuthStore(state => state.fetchUser)

  useEffect(() => {
    const initAuth = async () => {
      try {
        await fetchUser()
      } catch (error) {
        console.error('Auth initialization failed:', error)
      } finally {
        setInitialized(true)
      }
    }

    initAuth()
  }, [fetchUser])

  return (
    <AuthContext.Provider value={{ initialized }}>
      {children}
    </AuthContext.Provider>
  )
}