import { Metadata, Viewport } from 'next'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#FF6B35',
}

export const metadata: Metadata = {
  title: 'Customer App',
  description: 'A-DROP Customer App - اپلیکیشن مشتریان رستوران',
  icons: {
    icon: '/favicon.ico',
  },
}