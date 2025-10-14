import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { aiResponseCache, userContextCache } from '@/lib/ai/smart-cache'
import { generateWithLLM } from '@/lib/ai/embeddings'
import { logAI } from '@/lib/ai/logger'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  specialInstructions?: string
  modifiers?: string[]
  nutritionalInfo?: {
    calories?: number
    protein?: number
    carbs?: number
    fat?: number
  }
}

interface SmartCartRequest {
  action: 'analyze' | 'optimize' | 'validate' | 'suggest_combos' | 'apply_discounts'
  cart: CartItem[]
  userPreferences?: {
    dietaryRestrictions?: string[]
    allergies?: string[]
    budget?: number
    calorieTarget?: number
  }
  sessionId?: string
}

// تابع تحلیل ترکیب سبد خرید
async function analyzeCartComposition(cart: CartItem[]) {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const avgPrice = totalPrice / totalItems
  
  const categories = {
    appetizers: 0,
    mains: 0,
    desserts: 0,
    beverages: 0,
    sides: 0
  }

  // تحلیل تنوع غذا
  cart.forEach(item => {
    const name = item.name.toLowerCase()
    if (name.includes('پیش غذا') || name.includes('سالاد') || name.includes('سوپ')) {
      categories.appetizers += item.quantity
    } else if (name.includes('نوشیدنی') || name.includes('نوشابه') || name.includes('آب')) {
      categories.beverages += item.quantity
    } else if (name.includes('دسر') || name.includes('شیرینی') || name.includes('بستنی')) {
      categories.desserts += item.quantity
    } else if (name.includes('برنج') || name.includes('نان') || name.includes('سیب زمینی')) {
      categories.sides += item.quantity
    } else {
      categories.mains += item.quantity
    }
  })

  return {
    totalItems,
    totalPrice,
    avgPrice,
    categories,
    diversity: Object.values(categories).filter(count => count > 0).length
  }
}

// تابع بهینه‌سازی سبد خرید
async function optimizeCart(cart: CartItem[], userPreferences: any, menuItems: any[]) {
  const analysis = await analyzeCartComposition(cart)
  const suggestions: string[] = []
  const warnings: string[] = []

  // بررسی بودجه
  if (userPreferences.budget && analysis.totalPrice > userPreferences.budget) {
    warnings.push(`سبد شما ${(analysis.totalPrice - userPreferences.budget).toLocaleString('fa-IR')} تومان بیش از بودجه است.`)
    
    // پیشنهاد جایگزین‌های ارزان‌تر
    const alternatives = menuItems
      .filter(item => item.price < analysis.avgPrice && item.isAvailable)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3)
    
    if (alternatives.length > 0) {
      suggestions.push(`جایگزین‌های ارزان‌تر: ${alternatives.map(item => 
        `${item.name} (${item.price.toLocaleString('fa-IR')} تومان)`
      ).join(', ')}`)
    }
  }

  // بررسی تنوع غذا
  if (analysis.diversity < 2) {
    suggestions.push('برای تنوع بیشتر، می‌توانید پیش غذا یا نوشیدنی اضافه کنید.')
  }

  // بررسی حساسیت‌ها
  if (userPreferences.allergies?.length > 0) {
    cart.forEach(item => {
      const allergens = menuItems.find(m => m.id === item.id)?.allergens?.toLowerCase() || ''
      userPreferences.allergies.forEach((allergy: string) => {
        if (allergens.includes(allergy.toLowerCase())) {
          warnings.push(`توجه: ${item.name} ممکن است حاوی ${allergy} باشد.`)
        }
      })
    })
  }

  // بررسی کالری
  if (userPreferences.calorieTarget) {
    const totalCalories = cart.reduce((sum, item) => {
      const calories = item.nutritionalInfo?.calories || 300 // تخمین میانگین
      return sum + (calories * item.quantity)
    }, 0)

    if (totalCalories > userPreferences.calorieTarget) {
      warnings.push(`کل کالری سبد (${totalCalories}) بیش از هدف شما (${userPreferences.calorieTarget}) است.`)
    }
  }

  return { suggestions, warnings, analysis }
}

// تابع پیشنهاد combo های مناسب
async function suggestCombos(cart: CartItem[], menuItems: any[]) {
  const cartItemIds = cart.map(item => item.id)
  const availableItems = menuItems.filter(item => 
    item.isAvailable && !cartItemIds.includes(item.id)
  )

  const combos: any[] = []

  // کمبو کلاسیک: غذای اصلی + نوشیدنی
  const hasMain = cart.some(item => 
    !item.name.toLowerCase().includes('نوشیدنی') && 
    !item.name.toLowerCase().includes('دسر')
  )
  const hasBeverage = cart.some(item => item.name.toLowerCase().includes('نوشیدنی'))

  if (hasMain && !hasBeverage) {
    const beverages = availableItems.filter(item => 
      item.name.toLowerCase().includes('نوشیدنی')
    ).slice(0, 3)
    
    if (beverages.length > 0) {
      combos.push({
        type: 'main_beverage',
        title: 'کمبو غذا + نوشیدنی',
        items: beverages,
        discount: 10 // درصد تخفیف
      })
    }
  }

  // کمبو خانوادگی
  if (cart.length >= 2) {
    const desserts = availableItems.filter(item => 
      item.name.toLowerCase().includes('دسر')
    ).slice(0, 2)
    
    if (desserts.length > 0) {
      combos.push({
        type: 'family_combo',
        title: 'کمبو خانوادگی (دسر رایگان)',
        items: desserts,
        discount: 100 // دسر رایگان
      })
    }
  }

  return combos
}

// تابع اعمال تخفیف‌های هوشمند
async function applySmartDiscounts(cart: CartItem[], userHistory: any) {
  const discounts: any[] = []
  const totalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  // تخفیف حجمی
  if (totalValue > 100000) { // بالای 100 هزار تومان
    discounts.push({
      type: 'volume_discount',
      title: 'تخفیف خرید بالا',
      amount: Math.floor(totalValue * 0.1), // 10% تخفیف
      description: 'تخفیف ویژه برای خرید بالای 100 هزار تومان'
    })
  }

  // تخفیف مشتری وفادار
  if (userHistory.orderCount > 10) {
    discounts.push({
      type: 'loyalty_discount',
      title: 'تخفیف مشتری وفادار',
      amount: 15000,
      description: 'تخفیف ویژه برای مشتریان وفادار'
    })
  }

  // تخفیف سفارش اول
  if (userHistory.orderCount === 0) {
    discounts.push({
      type: 'first_order_discount',
      title: 'تخفیف سفارش اول',
      amount: Math.floor(totalValue * 0.15), // 15% تخفیف
      description: 'خوش آمدید! تخفیف ویژه سفارش اول'
    })
  }

  return discounts
}

export async function POST(req: NextRequest) {
  try {
    const body: SmartCartRequest = await req.json()
    const { action, cart, userPreferences = {}, sessionId } = body

    const ctx = await getAiContext(req, 'customer')
    const tenantId = ctx.tenantId
    const userId = ctx.userId

    // دریافت منو و تاریخچه کاربر
    const { PrismaClient } = await import('@prisma/client')
    const prisma = new PrismaClient()
    
    const [menuItems, userHistory] = await Promise.all([
      prisma.menuItem.findMany({
        where: { 
          // فلتر برای آیتم‌های فعال موقتاً حذف شد
        }
      }),
      prisma.order.findMany({
        where: { customerId: userId },
        select: { id: true, total: true, createdAt: true }
      })
    ])

    await prisma.$disconnect()

    let response: any = { success: true }

    switch (action) {
      case 'analyze':
        const analysis = await analyzeCartComposition(cart)
        response.data = {
          analysis,
          recommendations: await optimizeCart(cart, userPreferences, menuItems)
        }
        break

      case 'optimize':
        const optimization = await optimizeCart(cart, userPreferences, menuItems)
        response.data = optimization
        break

      case 'validate':
        const validation = await optimizeCart(cart, userPreferences, menuItems)
        response.data = {
          isValid: validation.warnings.length === 0,
          warnings: validation.warnings,
          suggestions: validation.suggestions
        }
        break

      case 'suggest_combos':
        const combos = await suggestCombos(cart, menuItems)
        response.data = { combos }
        break

      case 'apply_discounts':
        const discounts = await applySmartDiscounts(cart, {
          orderCount: userHistory.length,
          totalSpent: userHistory.reduce((sum, order) => sum + (order.total || 0), 0)
        })
        response.data = { discounts }
        break

      default:
        return NextResponse.json({
          success: false,
          error: 'INVALID_ACTION'
        }, { status: 400 })
    }

    // کش نتیجه برای عملکرد بهتر
    const cacheKey = `cart_analysis_${userId}_${JSON.stringify(cart).slice(0, 50)}`
    await aiResponseCache.set(cacheKey, response.data, {
      ttl: 300000, // 5 minutes
      tags: ['cart-analysis', userId || 'anonymous'],
      priority: 1
    })

    // لاگ فعالیت
    await logAI('AI_CHAT', {
      userId: userId || 'unknown',
      details: {
        tenantId,
        action,
        cartItems: cart.length,
        cartValue: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        sessionId
      }
    })

    return NextResponse.json(response)

  } catch (error: any) {
    console.error('Smart Cart Error:', error)
    return NextResponse.json({
      success: false,
      error: 'SMART_CART_FAILED',
      message: 'خطا در تحلیل سبد خرید'
    }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'