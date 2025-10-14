'use client'

import { useState, useEffect } from 'react'

interface RestaurantData {
  name: string
  description?: string
  address?: string
  phone?: string
  email?: string
  domain?: string
  location?: { lat: number; lng: number } | null
  logo?: string | null
  favicon?: string | null
  createdAt?: string
  updatedAt?: string
}

const defaultRestaurantData: RestaurantData = {
  name: 'A-DROP',
  description: '',
  address: '',
  phone: '',
  email: '',
  domain: '',
  location: null,
  logo: null,
  favicon: null
}

export const useRestaurantSettings = () => {
  const [restaurantData, setRestaurantData] = useState<RestaurantData>(defaultRestaurantData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRestaurantData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/settings/restaurant')
      
      if (!response.ok) {
        throw new Error('خطا در دریافت اطلاعات رستوران')
      }
      
      const data = await response.json()
      if (data.success) {
        setRestaurantData({ ...defaultRestaurantData, ...data.restaurant })
        
        // بروزرسانی favicon اگر موجود باشد
        if (data.restaurant.favicon) {
          updateFavicon(data.restaurant.favicon)
        }
        
        // بروزرسانی title صفحه
        if (data.restaurant.name) {
          document.title = `${data.restaurant.name} - پنل مدیریت`
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در دریافت اطلاعات رستوران')
      console.error('خطا در دریافت اطلاعات رستوران:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateFavicon = (faviconUrl: string) => {
    // حذف favicon های قبلی
    const existingFavicons = document.querySelectorAll('link[rel*="icon"]')
    existingFavicons.forEach(favicon => favicon.remove())
    
    // اضافه کردن favicon جدید
    const link = document.createElement('link')
    link.rel = 'icon'
    link.href = faviconUrl
    document.head.appendChild(link)
    
    // اضافه کردن apple-touch-icon
    const appleLink = document.createElement('link')
    appleLink.rel = 'apple-touch-icon'
    appleLink.href = faviconUrl
    document.head.appendChild(appleLink)
  }

  useEffect(() => {
    fetchRestaurantData()
  }, [])

  return {
    restaurantData,
    loading,
    error,
    fetchRestaurantData,
    updateFavicon,
    restaurantName: restaurantData.name,
    restaurantLogo: restaurantData.logo
  }
}

export default useRestaurantSettings
