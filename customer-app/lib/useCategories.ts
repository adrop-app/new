'use client'

import { useEffect, useState } from 'react'
import { apiGet, API_ENDPOINTS, Category } from './api'

export function useCategories() {
  const [data, setData] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    
    const loadCategories = async () => {
      setLoading(true)
      setError(null)
      try {
        const categories = await apiGet<Category[]>(API_ENDPOINTS.CATEGORIES)
        const activeCategories = categories.filter(cat => cat.isActive)
        setData(activeCategories)
      } catch (e: any) {
        if (e.name !== 'AbortError') {
          setError(e?.message || 'خطا در دریافت دسته‌بندی‌ها')
          console.error('Categories fetch error:', e)
        }
      } finally {
        setLoading(false)
      }
    }
    
    loadCategories()
    return () => controller.abort()
  }, [])

  return { data, loading, error }
}