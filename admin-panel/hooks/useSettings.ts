'use client'

import { useState, useEffect } from 'react'

interface Settings {
  id?: number
  restaurantName: string
  address?: string
  phone?: string
  email?: string
  website?: string
  currency: string
  taxRate: number
  serviceCharge: number
  emailNotifications: boolean
  smsNotifications: boolean
  orderNotifications: boolean
  lowStockNotifications: boolean
  maxLoginAttempts: number
  lockoutDuration: number
  maintenanceMode: boolean
  autoBackup: boolean
}

const defaultSettings: Settings = {
  restaurantName: 'A-DROP',
  currency: 'تومان',
  taxRate: 9,
  serviceCharge: 0,
  emailNotifications: true,
  smsNotifications: true,
  orderNotifications: true,
  lowStockNotifications: true,
  maxLoginAttempts: 5,
  lockoutDuration: 30,
  maintenanceMode: false,
  autoBackup: true
}

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSettings = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/settings')
      
      if (!response.ok) {
        throw new Error('خطا در دریافت تنظیمات')
      }
      
      const data = await response.json()
      setSettings({ ...defaultSettings, ...data })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در دریافت تنظیمات')
      console.error('خطا در دریافت تنظیمات:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateSettings = async (newSettings: Partial<Settings>) => {
    try {
      setError(null)
      
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      })
      
      if (!response.ok) {
        throw new Error('خطا در ذخیره تنظیمات')
      }
      
      const data = await response.json()
      setSettings({ ...defaultSettings, ...data })
      
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره تنظیمات')
      console.error('خطا در ذخیره تنظیمات:', err)
      return false
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  return {
    settings,
    loading,
    error,
    fetchSettings,
    updateSettings,
    restaurantName: settings.restaurantName
  }
}

export default useSettings
