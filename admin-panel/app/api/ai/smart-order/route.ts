import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { getVectorEngine } from '@/lib/ai/vector-engine'
import { aiResponseCache, userContextCache } from '@/lib/ai/smart-cache'
import { generateWithLLM } from '@/lib/ai/embeddings'
import { logAI } from '@/lib/ai/logger'

interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
  specialInstructions?: string
  modifiers?: string[]
}

interface SmartOrderRequest {
  message: string
  currentCart?: OrderItem[]
  userPreferences?: {
    dietaryRestrictions?: string[]
    allergies?: string[]
    previousOrders?: string[]
    favoriteItems?: string[]
    budget?: number
  }
  sessionId?: string
  language?: string
}

// تابع تحلیل پیام برای استخراج intent سفارش
async function analyzeOrderIntent(message: string, language: string = 'fa') {
  const prompt = `تحلیل پیام زیر و تشخیص نوع درخواست سفارش:

پیام: "${message}"

نوع‌های ممکن:
1. ADD_ITEM - اضافه کردن غذا به سبد
2. REMOVE_ITEM - حذف غذا از سبد  
3. MODIFY_ITEM - تغییر مقدار یا مشخصات غذا
4. VIEW_CART - مشاهده سبد خرید
5. CHECKOUT - نهایی کردن سفارش
6. RECOMMENDATION - درخواست پیشنهاد غذا
7. PRICE_INQUIRY - پرسش در مورد قیمت
8. INGREDIENTS_INQUIRY - پرسش در مورد مواد غذا
9. CLEAR_CART - پاک کردن سبد خرید
10. OTHER - سایر موارد

فقط نوع درخواست را برگردان:`

  const result = await generateWithLLM(prompt)
  return result?.trim() || 'OTHER'
}

// تابع استخراج اطلاعات غذا از پیام
async function extractFoodItems(message: string, menuItems: any[]) {
  const menuContext = menuItems.map(item => 
    `${item.name} - ${item.price} تومان - ${item.description || ''}`
  ).join('\n')

  const prompt = `از پیام زیر نام غذاها و مقدار آنها را استخراج کن:

پیام: "${message}"

منوی موجود:
${menuContext}

فرمت پاسخ (JSON):
{
  "items": [
    {
      "name": "نام غذا",
      "quantity": عدد,
      "specialInstructions": "توضیحات خاص (اختیاری)"
    }
  ]
}

اگر غذایی در منو نیست، آن را نادیده بگیر.
فقط JSON برگردان:`

  try {
    const result = await generateWithLLM(prompt)
    return JSON.parse(result || '{"items":[]}')
  } catch {
    return { items: [] }
  }
}

// تابع پیشنهاد غذا بر اساس ترجیحات کاربر
async function generateRecommendations(userPreferences: any, menuItems: any[], budget?: number) {
  const availableItems = menuItems.filter(item => item.isAvailable)
  let filteredItems = availableItems

  // فیلتر بر اساس بودجه
  if (budget) {
    filteredItems = filteredItems.filter(item => item.price <= budget)
  }

  // فیلتر بر اساس حساسیت‌ها
  if (userPreferences.allergies?.length > 0) {
    filteredItems = filteredItems.filter(item => {
      const allergens = item.allergens?.toLowerCase() || ''
      return !userPreferences.allergies.some((allergy: string) => 
        allergens.includes(allergy.toLowerCase())
      )
    })
  }

  // مرتب‌سازی بر اساس محبوبیت و فروش
  const sortedItems = filteredItems.sort((a, b) => {
    // ترجیح به غذاهای محبوب کاربر
    if (userPreferences.favoriteItems?.includes(a.name)) return -1
    if (userPreferences.favoriteItems?.includes(b.name)) return 1
    
    // سپس بر اساس فروش
    return (b.sold || 0) - (a.sold || 0)
  })

  return sortedItems.slice(0, 5)
}

// تابع محاسبه قیمت سبد خرید
function calculateCartTotal(cart: OrderItem[]) {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
}

export async function POST(req: NextRequest) {
  try {
    const body: SmartOrderRequest = await req.json()
    const { message, currentCart = [], userPreferences = {}, sessionId, language = 'fa' } = body

    const ctx = await getAiContext(req, 'customer')
    const tenantId = ctx.tenantId || 'default'
    const userId = ctx.userId || 'anonymous'

    // کش context کاربر
    const userCacheKey = `user_context_${userId}_${sessionId || 'default'}`
    const userContext = await userContextCache.getOrSet(userCacheKey, async () => ({
      preferences: userPreferences,
      orderHistory: [],
      currentSession: Date.now()
    }), {
      ttl: 3600000, // 1 hour
      tags: ['user-context', userId],
      priority: 2
    })

    // دریافت منو
    const { PrismaClient } = await import('@prisma/client')
    const prisma = new PrismaClient()
    
    const menuItems = await prisma.menuItem.findMany({
      where: { 
        // فلتر برای آیتم‌های فعال موقتاً حذف شد
      },
      orderBy: { createdAt: 'desc' }
    })

    await prisma.$disconnect()

    // تحلیل intent
    const intent = await analyzeOrderIntent(message, language)
    console.log('Order Intent:', intent)

    let response: any = {
      intent,
      message: '',
      cart: currentCart,
      suggestions: [],
      total: calculateCartTotal(currentCart),
      actions: []
    }

    switch (intent) {
      case 'ADD_ITEM':
        const extractedItems = await extractFoodItems(message, menuItems)
        
        for (const item of extractedItems.items) {
          const menuItem = menuItems.find(m => 
            m.name.toLowerCase().includes(item.name.toLowerCase())
          )
          
          if (menuItem) {
            const existingIndex = currentCart.findIndex(c => c.id === menuItem.id)
            
            if (existingIndex >= 0) {
              currentCart[existingIndex].quantity += item.quantity
            } else {
              currentCart.push({
                id: menuItem.id,
                name: menuItem.name,
                price: menuItem.price,
                quantity: item.quantity,
                specialInstructions: item.specialInstructions
              })
            }
          }
        }

        response.cart = currentCart
        response.total = calculateCartTotal(currentCart)
        response.message = extractedItems.items.length > 0 
          ? `${extractedItems.items.length} مورد به سبد شما اضافه شد.`
          : 'متوجه نشدم کدام غذا را می‌خواهید. لطفاً دوباره تلاش کنید.'
        response.actions = ['view_cart', 'checkout', 'continue_shopping']
        break

      case 'REMOVE_ITEM':
        const removeItems = await extractFoodItems(message, menuItems)
        
        for (const item of removeItems.items) {
          const index = currentCart.findIndex(c => 
            c.name.toLowerCase().includes(item.name.toLowerCase())
          )
          
          if (index >= 0) {
            if (currentCart[index].quantity > item.quantity) {
              currentCart[index].quantity -= item.quantity
            } else {
              currentCart.splice(index, 1)
            }
          }
        }

        response.cart = currentCart
        response.total = calculateCartTotal(currentCart)
        response.message = 'موارد درخواستی از سبد حذف شد.'
        response.actions = ['view_cart', 'continue_shopping']
        break

      case 'VIEW_CART':
        if (currentCart.length === 0) {
          response.message = 'سبد خرید شما خالی است. آیا می‌خواهید غذا سفارش دهید?'
          response.suggestions = await generateRecommendations(userPreferences, menuItems)
          response.actions = ['browse_menu', 'get_recommendations']
        } else {
          const cartSummary = currentCart.map(item => 
            `${item.name} × ${item.quantity} = ${(item.price * item.quantity).toLocaleString('fa-IR')} تومان`
          ).join('\n')
          
          response.message = `سبد خرید شما:\n${cartSummary}\n\nجمع کل: ${response.total.toLocaleString('fa-IR')} تومان`
          response.actions = ['checkout', 'modify_cart', 'continue_shopping']
        }
        break

      case 'RECOMMENDATION':
        const recommendations = await generateRecommendations(
          userPreferences, 
          menuItems, 
          userPreferences.budget
        )
        
        response.suggestions = recommendations
        response.message = recommendations.length > 0
          ? `پیشنهادات ما برای شما:\n${recommendations.map((item, i) => 
              `${i + 1}. ${item.name} - ${item.price.toLocaleString('fa-IR')} تومان`
            ).join('\n')}`
          : 'متاسفانه پیشنهادی مناسب ترجیحات شما پیدا نکردیم.'
        response.actions = ['add_suggested', 'browse_menu', 'modify_preferences']
        break

      case 'CHECKOUT':
        if (currentCart.length === 0) {
          response.message = 'سبد خرید شما خالی است. ابتدا غذا اضافه کنید.'
          response.actions = ['browse_menu']
        } else {
          response.message = `آماده تکمیل سفارش؟\nجمع کل: ${response.total.toLocaleString('fa-IR')} تومان\n\nلطفاً اطلاعات تحویل را وارد کنید.`
          response.actions = ['confirm_order', 'modify_cart', 'add_delivery_info']
        }
        break

      case 'CLEAR_CART':
        response.cart = []
        response.total = 0
        response.message = 'سبد خرید پاک شد.'
        response.suggestions = await generateRecommendations(userPreferences, menuItems)
        response.actions = ['browse_menu', 'get_recommendations']
        break

      default:
        // استفاده از سیستم Vector برای پاسخ هوشمند
        const vectorEngine = getVectorEngine()
        const searchResults = await vectorEngine.semanticSearch(message, tenantId, language, 3)
        
        if (searchResults.length > 0) {
          const relevantInfo = searchResults.map(r => r.document.content).join('\n')
          const contextPrompt = `بر اساس اطلاعات زیر به سوال کاربر پاسخ دهید:

اطلاعات مرتبط:
${relevantInfo}

سوال کاربر: "${message}"

پاسخ مفید و مرتبط به سفارش غذا ارائه دهید:`

          const smartResponse = await generateWithLLM(contextPrompt)
          response.message = smartResponse || 'متوجه نشدم. آیا می‌خواهید منو را مشاهده کنید؟'
        } else {
          response.message = 'متوجه نشدم. آیا می‌خواهید منو را مشاهده کنید یا کمک با سفارش نیاز دارید؟'
        }
        
        response.actions = ['browse_menu', 'get_help', 'speak_to_human']
        break
    }

    // به‌روزرسانی context کاربر
    await userContextCache.set(userCacheKey, {
      ...userContext,
      lastInteraction: Date.now(),
      lastIntent: intent,
      cartValue: response.total
    }, {
      ttl: 3600000,
      tags: ['user-context', userId],
      priority: 2
    })

    // لاگ فعالیت
    await logAI('AI_CHAT', {
      userId: userId || 'anonymous',
      details: {
        tenantId,
        intent,
        message,
        cartItems: response.cart.length,
        cartValue: response.total,
        sessionId
      }
    })

    return NextResponse.json({
      success: true,
      data: response
    })

  } catch (error: any) {
    console.error('Smart Order Error:', error)
    return NextResponse.json({
      success: false,
      error: 'SMART_ORDER_FAILED',
      message: 'خطا در پردازش سفارش هوشمند'
    }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'