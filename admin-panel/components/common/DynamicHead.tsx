'use client'

import { useEffect } from 'react'
import { useRestaurantSettings } from '@/hooks/useRestaurantSettings'

export default function DynamicHead() {
  const { restaurantData } = useRestaurantSettings()

  useEffect(() => {
    // بروزرسانی title صفحه
    if (restaurantData.name && restaurantData.name !== 'A-DROP') {
      document.title = `${restaurantData.name} - پنل مدیریت`
    } else {
      document.title = 'A-DROP - پنل مدیریت'
    }

    // بروزرسانی meta description
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', `پنل مدیریت رستوران ${restaurantData.name || 'A-DROP'}`)
    }
  }, [restaurantData.name])

  useEffect(() => {
    // بروزرسانی favicon
    if (restaurantData.favicon) {
      // حذف favicon های قبلی
      const existingFavicons = document.querySelectorAll('link[rel*="icon"]')
      existingFavicons.forEach(favicon => favicon.remove())
      
      // اضافه کردن favicon جدید
      const link = document.createElement('link')
      link.rel = 'icon'
      link.href = restaurantData.favicon
      link.type = 'image/x-icon'
      document.head.appendChild(link)
      
      // اضافه کردن apple-touch-icon
      const appleLink = document.createElement('link')
      appleLink.rel = 'apple-touch-icon'
      appleLink.href = restaurantData.favicon
      document.head.appendChild(appleLink)
      
      // اضافه کردن shortcut icon
      const shortcutLink = document.createElement('link')
      shortcutLink.rel = 'shortcut icon'
      shortcutLink.href = restaurantData.favicon
      shortcutLink.type = 'image/x-icon'
      document.head.appendChild(shortcutLink)
    }
  }, [restaurantData.favicon])

  return null // این کامپوننت چیزی رندر نمی‌کند
}
