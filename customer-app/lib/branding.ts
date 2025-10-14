export type RestaurantBranding = {
  name: string
  description?: string
  address?: string
  phone?: string
  email?: string
  domain?: string
  location?: any
  logo?: string | null
  favicon?: string | null
  createdAt?: string
  updatedAt?: string
}

type ApiResponse = { success: boolean; restaurant?: RestaurantBranding; message?: string }

import { ADMIN_API_BASE } from './config'

function toAbsolute(url?: string | null): string | null {
  if (!url) return null
  // If already absolute
  if (/^https?:\/\//i.test(url)) return url
  // Ensure leading slash
  const path = url.startsWith('/') ? url : `/${url}`
  return `${ADMIN_API_BASE}${path}`
}

export async function getBranding(init?: RequestInit): Promise<RestaurantBranding> {
  const res = await fetch(`${ADMIN_API_BASE}/api/settings/restaurant`, { cache: 'no-store', ...init })
  if (!res.ok) throw new Error(`Branding fetch failed: ${res.status}`)
  const data = (await res.json()) as ApiResponse
  const restaurant = data.restaurant || ({} as RestaurantBranding)
  return {
    name: restaurant.name || 'A-DROP',
    description: restaurant.description || '',
    address: restaurant.address || '',
    phone: restaurant.phone || '',
    email: restaurant.email || '',
    domain: restaurant.domain || '',
    location: restaurant.location ?? null,
    logo: toAbsolute(restaurant.logo ?? null),
    favicon: toAbsolute(restaurant.favicon ?? null),
    createdAt: restaurant.createdAt,
    updatedAt: restaurant.updatedAt,
  }
}
