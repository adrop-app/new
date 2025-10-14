import { useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'

export function useUser(autoFetch: boolean = true) {
  const { user, fetchUser, loading } = useAuthStore()
  useEffect(() => { if (autoFetch && !user) fetchUser() }, [autoFetch, user])
  return { user, loading }
}
