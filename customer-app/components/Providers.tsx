"use client"

import React from 'react'
import { ConfigProvider, App } from 'antd'
import faIR from 'antd/locale/fa_IR'
import { BrandingProvider } from '@/components/branding/BrandingContext'
import { AuthProvider } from '@/components/auth/AuthProvider'
import type { RestaurantBranding } from '@/lib/branding'
import { CartProvider } from '../stores/cart'

export default function Providers({ children, initialBranding }: { children: React.ReactNode; initialBranding: RestaurantBranding }) {
  return (
    <ConfigProvider locale={faIR} direction="rtl" theme={{ token: { colorPrimary: '#1677ff', fontFamily: 'IRANSans, Tahoma, Arial, sans-serif' } }}>
      <App>
        <BrandingProvider branding={initialBranding}>
          <AuthProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </AuthProvider>
        </BrandingProvider>
      </App>
    </ConfigProvider>
  )
}
