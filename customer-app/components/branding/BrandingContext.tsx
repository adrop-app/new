"use client"

import React from 'react'
import type { RestaurantBranding } from '@/lib/branding'

type BrandingContextValue = {
  branding: RestaurantBranding
}

const BrandingContext = React.createContext<BrandingContextValue | undefined>(undefined)

export function BrandingProvider({ branding, children }: { branding: RestaurantBranding; children: React.ReactNode }) {
  return <BrandingContext.Provider value={{ branding }}>{children}</BrandingContext.Provider>
}

export function useBranding(): BrandingContextValue {
  const ctx = React.useContext(BrandingContext)
  if (!ctx) throw new Error('useBranding must be used within BrandingProvider')
  return ctx
}
