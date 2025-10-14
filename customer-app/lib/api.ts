export const API_BASE = process.env.NEXT_PUBLIC_ADMIN_API_BASE || 'http://localhost:3000'

// Offline mode: skip network calls when admin API isn't running.
// Toggle via env NEXT_PUBLIC_OFFLINE=1 or localStorage key 'adrop_offline' (client-side only).
export const OFFLINE =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_OFFLINE === '1') ||
  false

// Helper function to get correct image URL
export function getImageUrl(imagePath?: string | null): string | undefined {
  if (!imagePath) return undefined
  
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) return imagePath
  
  // If it starts with uploads/, use API route
  if (imagePath.startsWith('uploads/')) {
    return `${API_BASE}/api/${imagePath}`
  }
  
  // If it starts with /, treat as relative path from admin panel
  if (imagePath.startsWith('/')) {
    return `${API_BASE}${imagePath}`
  }
  
  // Otherwise, assume it's a relative path to uploads
  return `${API_BASE}/api/uploads/${imagePath}`
}

// API endpoints paths
export const API_ENDPOINTS = {
  // Menu & Categories
  MENU_ITEMS: '/api/menu-items',
  CATEGORIES: '/api/categories',
  
  // Orders
  ORDERS: '/api/orders',
  ORDER_BY_ID: (id: string) => `/api/orders/${id}`,
  
  // Tables & Reservations
  TABLES_PUBLIC: '/api/tables/public',
  RESERVATIONS: '/api/reservations',
  RESERVATION_AVAILABILITY: '/api/reservation/availability',
  RESERVATIONS_CHECK_AVAILABILITY: '/api/reservations/check-availability',
  
  // Auth & User
  AUTH_LOGIN: '/api/customers/login',
  AUTH_REGISTER: '/api/customers/register',
  AUTH_LOGOUT: '/api/auth/logout',
  // Legacy key kept for compatibility (points to /auth/profile if needed)
  USER_PROFILE: '/api/auth/profile',
  AUTH_ME: '/api/auth/me',
  AUTH_PROFILE: '/api/auth/profile',
  
  // Loyalty
  LOYALTY_PROFILE: '/api/loyalty/profile',
  LOYALTY_REWARDS: '/api/loyalty/rewards',
  
  // Marketing
  MARKETING_BANNERS: '/api/marketing/banners',
  MARKETING_OFFERS: '/api/marketing/offers',
  MARKETING_COUPONS: '/api/marketing/coupons',
  
  // AI & Chat
  AI_CHAT: '/api/ai/chat',
  AI_CONFIG: '/api/ai/config',
  AI_CONVERSATIONS: '/api/ai/conversations',
  
  // Support
  SUPPORT_TICKETS: '/api/support/tickets',
  SUPPORT_CHAT: '/api/support/chat',
  
  // Settings
  RESTAURANT_INFO: '/api/settings/restaurant',
  BUSINESS_HOURS: '/api/settings/business-hours',
} as const

let consecutiveFailures = 0
const FAILURE_THRESHOLD = 2
const BREAKER_TIMEOUT_MS = 10_000
let breakerUntil = 0

function isClient() {
  return typeof window !== 'undefined'
}

function isOfflineRuntime() {
  // Check env first, then a client-side localStorage flag
  if (OFFLINE) return true
  if (isClient()) {
    try {
      return window.localStorage.getItem('adrop_offline') === '1'
    } catch {}
  }
  return false
}

function breakerOpen() {
  return Date.now() < breakerUntil
}

function recordFailure() {
  consecutiveFailures++
  if (consecutiveFailures >= FAILURE_THRESHOLD) {
    breakerUntil = Date.now() + BREAKER_TIMEOUT_MS
  }
}

function recordSuccess() {
  consecutiveFailures = 0
  breakerUntil = 0
}

export type ApiResult<T> = {
  success: boolean
  message?: string
} & T

export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  if (isOfflineRuntime() || breakerOpen()) {
    throw new Error(`OFFLINE: skipped GET ${path}`)
  }
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> || {}),
    }
    
    // Add auth token if available
    if (isClient()) {
      const token = localStorage.getItem('auth_token')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }
    
    const res = await fetch(`${API_BASE}${path}`, { 
      ...init, 
      headers,
      cache: 'no-store' 
    })
    
    if (!res.ok) {
      recordFailure()
      throw new Error(`GET ${path} failed: ${res.status}`)
    }
    recordSuccess()
    return res.json()
  } catch (err) {
    recordFailure()
    throw err
  }
}

export async function apiPost<T>(path: string, body: any, init?: RequestInit): Promise<T> {
  if (isOfflineRuntime() || breakerOpen()) {
    throw new Error(`OFFLINE: skipped POST ${path}`)
  }
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> || {}),
    }
    
    // Add auth token if available
    if (isClient()) {
      const token = localStorage.getItem('auth_token')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }
    
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      ...init,
    })
    
    if (!res.ok) {
      recordFailure()
      throw new Error(`POST ${path} failed: ${res.status}`)
    }
    recordSuccess()
    return res.json()
  } catch (err) {
    recordFailure()
    throw err
  }
}

export type Category = {
  id: string
  name: string
  nameEn?: string
  parentId?: string | null
  priority?: number
  isActive: boolean
  children?: Category[]
  _count?: {
    menuItems: number
    children: number
  }
}

export type MenuItemDTO = {
  id: string
  name: string
  nameEn?: string
  description?: string | null
  price: number
  discountPrice?: number | null
  images?: string | null
  categoryId: string
  category?: Category
  isAvailable: boolean
  preparationTime?: number
  priority?: number
  allergens?: string[]
  nutritionInfo?: any
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED'

export type OrderItem = {
  id: string
  quantity: number
  price: number
  notes?: string
  menuItem: MenuItemDTO
}

export type Order = {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerId?: string
  customerAddress?: string
  status: OrderStatus
  type: 'dine-in' | 'takeaway' | 'delivery'
  totalAmount: number
  paymentMethod?: string
  notes?: string
  tableNumber?: string
  estimatedTime?: number
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

export type Table = {
  id: string
  number: string
  capacity: number
  location?: string
  isAvailable: boolean
}

export type TimeSlot = {
  time: string
  available: boolean
  availableTablesCount: number
  tableIds: string[]
}

export type Reservation = {
  id: string
  date: string
  time: string
  partySize: number
  status: 'PENDING' | 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED'
  customerName: string
  customerPhone: string
  tableId?: string
  table?: Table
  notes?: string
  createdAt: string
}

export type User = {
  id: string
  name: string
  phone: string
  email?: string
  addresses?: Address[]
}

export type Address = {
  id: string
  title: string
  street: string
  city: string
  zipCode?: string
  isDefault: boolean
}

export type LoyaltyProfile = {
  points: number
  tier: string
  nextReward?: any
  totalSpent: number
  visitsCount: number
}

export type MarketingBanner = {
  id: string
  title: string
  description?: string
  image?: string
  link?: string
  isActive: boolean
  startDate?: string
  endDate?: string
}

export type Offer = {
  id: string
  title: string
  description?: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minAmount?: number
  maxDiscount?: number
  code?: string
  isActive: boolean
  startDate?: string
  endDate?: string
}

export type SupportTicket = {
  id: string
  subject: string
  description: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  createdAt: string
  updatedAt: string
  messages?: SupportMessage[]
}

export type SupportMessage = {
  id: string
  content: string
  isFromCustomer: boolean
  createdAt: string
}

export type RestaurantInfo = {
  name: string
  description?: string
  logo?: string
  address: string
  phone: string
  email?: string
  website?: string
  social?: {
    instagram?: string
    facebook?: string
    twitter?: string
  }
  businessHours?: {
    [key: string]: {
      open: string
      close: string
      isOpen: boolean
    }
  }
}

export type OrderItemInput = { id: string; quantity: number; price: number; notes?: string }
export type CreateOrderInput = {
  customer: { name: string; phone: string; id?: string; address?: string }
  type?: 'dine-in' | 'takeaway' | 'delivery'
  totalAmount: number
  discount?: number
  couponCode?: string
  paymentMethod?: string
  notes?: string
  tableNumber?: string | number | null
  items: OrderItemInput[]
}
