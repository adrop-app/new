"use client"

import { useEffect, useState } from 'react'
import { apiGet, API_ENDPOINTS, MenuItemDTO, OFFLINE } from './api'

export type MenuItem = MenuItemDTO

const CACHE_KEY = 'adrop_menu_cache'
const CACHE_TIMESTAMP_KEY = 'adrop_menu_cache_timestamp'
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

// Save menu to localStorage
const saveMenuToCache = (menuItems: MenuItem[]) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CACHE_KEY, JSON.stringify(menuItems))
      localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString())
    }
  } catch (error) {
    console.warn('Failed to save menu to cache:', error)
  }
}

// Load menu from localStorage
const loadMenuFromCache = (): MenuItem[] | null => {
  try {
    if (typeof window === 'undefined') return null
    
    const cached = localStorage.getItem(CACHE_KEY)
    const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY)
    
    if (!cached || !timestamp) return null
    
    const cacheAge = Date.now() - parseInt(timestamp)
    if (cacheAge > CACHE_DURATION) {
      // Cache expired
      localStorage.removeItem(CACHE_KEY)
      localStorage.removeItem(CACHE_TIMESTAMP_KEY)
      return null
    }
    
    return JSON.parse(cached)
  } catch (error) {
    console.warn('Failed to load menu from cache:', error)
    return null
  }
}

// Check if we're in offline mode
const isOfflineMode = (): boolean => {
  if (typeof window === 'undefined') return false
  
  // Check localStorage flag
  const offlineFlag = localStorage.getItem('adrop_offline')
  if (offlineFlag === 'true') return true
  
  // Check network status
  if (!navigator.onLine) return true
  
  // Check environment variable
  return OFFLINE
}

export function useMenuItems(params: { search?: string; categoryId?: string } = {}) {
  const [data, setData] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOffline, setIsOffline] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    
    const run = async () => {
      setLoading(true)
      setError(null)
      setIsOffline(false)
      
      // Check if we're in offline mode
      const offline = isOfflineMode()
      
      if (offline) {
        // Load from cache when offline
        const cachedMenu = loadMenuFromCache()
        if (cachedMenu) {
          let filteredMenu = cachedMenu
          
          // Apply client-side filtering for search and category
          if (params.search) {
            const searchTerm = params.search.toLowerCase()
            filteredMenu = filteredMenu.filter(item => 
              item.name.toLowerCase().includes(searchTerm) ||
              item.description?.toLowerCase().includes(searchTerm)
            )
          }
          
          if (params.categoryId) {
            filteredMenu = filteredMenu.filter(item => item.categoryId === params.categoryId)
          }
          
          setData(filteredMenu)
          setIsOffline(true)
          setLoading(false)
          return
        } else {
          setError('منو در حالت آفلاین موجود نیست')
          setIsOffline(true)
          setLoading(false)
          return
        }
      }
      
      try {
        const sp = new URLSearchParams()
        if (params.search) sp.set('search', params.search)
        if (params.categoryId) sp.set('categoryId', params.categoryId)
        sp.set('limit', '50')
        sp.set('available', 'true') // Only show available items
        
        const result = await apiGet<MenuItem[]>(`${API_ENDPOINTS.MENU_ITEMS}?${sp.toString()}`)
        const menuItems = result || []
        
        setData(menuItems)
        
        // Save to cache when online (only for full menu without filters)
        if (!params.search && !params.categoryId && menuItems.length > 0) {
          saveMenuToCache(menuItems)
        }
      } catch (e: any) {
        if (e.name !== 'AbortError') {
          // Try to load from cache as fallback
          const cachedMenu = loadMenuFromCache()
          if (cachedMenu) {
            let filteredMenu = cachedMenu
            
            // Apply client-side filtering
            if (params.search) {
              const searchTerm = params.search.toLowerCase()
              filteredMenu = filteredMenu.filter(item => 
                item.name.toLowerCase().includes(searchTerm) ||
                item.description?.toLowerCase().includes(searchTerm)
              )
            }
            
            if (params.categoryId) {
              filteredMenu = filteredMenu.filter(item => item.categoryId === params.categoryId)
            }
            
            setData(filteredMenu)
            setIsOffline(true)
            setError('ارتباط با سرور برقرار نشد، منوی کش شده نمایش داده می‌شود')
          } else {
            setError(e?.message || 'خطای شبکه')
          }
          console.error('Menu items fetch error:', e)
        }
      } finally {
        setLoading(false)
      }
    }
    
    run()
    return () => controller.abort()
  }, [params.search, params.categoryId])

  return { data, loading, error, isOffline }
}
