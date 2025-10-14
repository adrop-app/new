import './globals.css'
import 'antd/dist/reset.css'
import React from 'react'
import Providers from '@/components/Providers'
import AppLayout from '@/components/layout/AppLayout'
import { getBranding } from '@/lib/branding'

export async function generateViewport() {
  return {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    themeColor: '#FF6B35'
  }
}

export async function generateMetadata() {
  try {
    const branding = await getBranding()
    const title = branding.name || 'Customer App'
    const description = branding.description || 'اپلیکیشن مشتریان رستوران'
    const icons = branding.favicon ? [{ url: branding.favicon }] : []
    return { 
      title, 
      description, 
      icons
    }
  } catch {
    return { 
      title: 'Customer App', 
      description: 'A-DROP Customer App'
    }
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let branding
  try {
    branding = await getBranding()
  } catch {
    branding = { name: 'A-DROP', description: '', address: '', phone: '', email: '', domain: '', location: null, logo: null, favicon: null }
  }
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Providers initialBranding={branding}>
          <AppLayout>
            {children}
          </AppLayout>
        </Providers>
      </body>
    </html>
  )
}
