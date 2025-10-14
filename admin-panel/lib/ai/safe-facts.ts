import { prisma } from '@/lib/prisma'
import { AIChannel, sanitizeRows } from './policy'

// Simple in-memory cache with TTL to reduce DB hits during chat
type CacheEntry<T> = { at: number; data: T }
const MENU_CACHE: Record<string, CacheEntry<any[]> | undefined> = {}
const MENU_TTL_MS = 30_000 // 30s

export async function getMenuForChannel(channel: AIChannel) {
  const cacheKey = `menu:${channel}`
  const now = Date.now()
  const cached = MENU_CACHE[cacheKey]
  if (cached && now - cached.at < MENU_TTL_MS) {
    return cached.data
  }

  const items = await prisma.menuItem.findMany({
    select: {
      id: true, name: true, description: true, price: true, discountPrice: true,
      ingredients: true, allergens: true, preparationTime: true, tags: true, isAvailable: true,
      soldCount: true,
    },
    orderBy: { priority: 'desc' },
    take: 50,
  })
  const rows = items.map(i => ({
    id: i.id,
    name: i.name,
    description: i.description,
    price: i.price,
    discountPrice: i.discountPrice ?? undefined,
    ingredients: i.ingredients,
    allergens: i.allergens,
    preparationTime: i.preparationTime,
    tags: i.tags,
    isAvailable: i.isAvailable,
    sold: i.soldCount,
    margin: undefined as unknown as number, // not persisted; could be computed later
  }))
  const sanitized = sanitizeRows(channel, 'menuItem', rows)
  MENU_CACHE[cacheKey] = { at: now, data: sanitized }
  return sanitized
}

export async function getAdminAggregates() {
  // Minimal aggregates; extend with real GROUP BYs as needed
  const ordersToday = await prisma.order.count({
    where: {
      createdAt: { gte: new Date(new Date().toDateString()) },
    },
  })
  const topItems = await prisma.menuItem.findMany({
    select: { id: true, name: true, soldCount: true },
    orderBy: { soldCount: 'desc' },
    take: 5,
  })
  return { ordersToday, topItems }
}
