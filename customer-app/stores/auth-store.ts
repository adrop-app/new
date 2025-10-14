import { create, StateCreator } from 'zustand'
import { apiGet, apiPost, API_ENDPOINTS } from '@/lib/api'

export interface AuthUser {
  id: string
  name: string
  email?: string
  phone?: string
  role?: string
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  loading: boolean
  error: string | null
  login: (contact: string, password?: string, remember?: boolean) => Promise<boolean>
  register: (name: string, contact: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  fetchUser: () => Promise<void>
  setToken: (t: string | null) => void
  setUser: (user: AuthUser | null) => void
}

const creator: StateCreator<AuthState> = (set, get) => ({
  user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth_user') || 'null') : null,
  token: typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null,
  loading: false,
  error: null,
  setToken: (t: string | null) => {
    if (typeof window !== 'undefined') {
      if (t) localStorage.setItem('auth_token', t)
      else localStorage.removeItem('auth_token')
    }
    set({ token: t })
  },
  setUser: (user: AuthUser | null) => {
    if (typeof window !== 'undefined') {
      if (user) localStorage.setItem('auth_user', JSON.stringify(user))
      else localStorage.removeItem('auth_user')
    }
    set({ user })
  },
  login: async (contact: string, password?: string, remember: boolean = false) => {
    set({ loading: true, error: null })
    try {
      // Detect if contact is phone or email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      const isEmail = emailRegex.test(contact)
      
      const payload = {
        [isEmail ? 'email' : 'phone']: contact,
        password: password || 'no-password',
        remember
      }
      
  // apiPost already prepends API_BASE, so pass only relative path
  const res: any = await apiPost(API_ENDPOINTS.AUTH_LOGIN, payload)
      const token = res?.token
      if (token) get().setToken(token)
      if (res?.user) get().setUser(res.user)
      set({ loading: false })
      return true
    } catch (e: any) {
      set({ error: e.message || 'خطای ورود', loading: false })
      return false
    }
  },
  register: async (name: string, contact: string, password: string) => {
    set({ loading: true, error: null })
    try {
      // Detect if contact is phone or email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      const isEmail = emailRegex.test(contact)
      if (!password || password.length < 6) {
        set({ error: 'رمز عبور باید حداقل ۶ کاراکتر باشد', loading: false })
        return false
      }
      const payload = {
        name,
        [isEmail ? 'email' : 'phone']: contact,
        password
      }
      // apiPost already prepends API_BASE, so pass only relative path
      const res: any = await apiPost(API_ENDPOINTS.AUTH_REGISTER, payload)
      if (res?.success && res?.token) {
        get().setToken(res.token)
        if (res?.user) get().setUser(res.user)
        set({ loading: false })
        return true
      } else {
        set({ error: res?.message || 'خطای ثبت نام', loading: false })
        return false
      }
    } catch (e: any) {
      set({ error: e.message || 'خطای ثبت نام', loading: false })
      return false
    }
  },
  logout: async () => {
    try {
      await apiPost(API_ENDPOINTS.AUTH_LOGOUT, {})
    } catch {}
    get().setToken(null)
    get().setUser(null)
  },
  fetchUser: async () => {
    if (get().loading) return
    const token = get().token || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null)
    if (!token) return
    set({ loading: true })
    try {
      const res: any = await apiGet(API_ENDPOINTS.AUTH_ME)
      if (res?.user) get().setUser(res.user)
    } catch (e) {
      // token invalid
      get().setToken(null)
      get().setUser(null)
    } finally {
      set({ loading: false })
    }
  }
})

export const useAuthStore = create<AuthState>(creator)
