import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface SeedPromptRequest {
  type: 'restaurant' | 'orders' | 'menu' | 'custom'
  prompt?: string
  context?: any
}

export async function POST(request: NextRequest) {
  try {
    const body: SeedPromptRequest = await request.json()
    const { type, prompt, context } = body

    console.log('🌱 Seeding AI prompts:', { type })

    // پرامپت‌های از پیش تعریف شده برای انواع مختلف
    const predefinedPrompts = {
      restaurant: `شما دستیار هوشمند رستوران A-DROP هستید. 
تخصص شما در:
- مدیریت سفارشات غذا
- اطلاعات منو و قیمت‌ها
- مشاوره غذایی
- وضعیت آماده‌سازی غذا
- رزرو میز
- خدمات مشتری

همیشه پاسخ‌های دقیق، مفید و دوستانه ارائه دهید.`,

      orders: `شما متخصص مدیریت سفارشات رستوران هستید.
وظایف شما:
- بررسی وضعیت سفارشات
- تخمین زمان آماده‌سازی
- مدیریت صف آشپزخانه
- اطلاع‌رسانی تغییرات
- رهگیری تحویل

اطلاعات دقیق و به‌روز ارائه دهید.`,

      menu: `شما کارشناس منو و غذاهای رستوران A-DROP هستید.
تخصص‌های شما:
- معرفی غذاها و نوشیدنی‌ها
- اطلاعات قیمت و مواد اولیه
- پیشنهاد غذا بر اساس سلیقه
- اطلاع از آلرژی‌ها
- ویژگی‌های تغذیه‌ای

پاسخ‌های جذاب و اطلاعاتی ارائه دهید.`,

      custom: prompt || 'شما دستیار هوشمند رستوران هستید.'
    }

    const selectedPrompt = predefinedPrompts[type] || predefinedPrompts.custom

    // ذخیره در دیتابیس (اختیاری)
    try {
      // در صورت وجود جدول prompts در دیتابیس
      // await prisma.aiPrompt.create({
      //   data: {
      //     type,
      //     content: selectedPrompt,
      //     context: context ? JSON.stringify(context) : null,
      //     isActive: true
      //   }
      // })
    } catch (dbError) {
      console.log('ℹ️ Database prompt storage skipped (table may not exist)')
    }

    return NextResponse.json({
      success: true,
      type,
      prompt: selectedPrompt,
      seeded: true,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Error seeding prompts:', error)
    return NextResponse.json({
      success: false,
      error: 'خطا در بارگذاری پرامپت‌های AI'
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'restaurant'

    // بازگردانی پرامپت‌های موجود
    const prompts = {
      restaurant: 'دستیار هوشمند رستوران A-DROP',
      orders: 'متخصص مدیریت سفارشات',
      menu: 'کارشناس منو و غذاها',
      custom: 'دستیار شخصی‌سازی شده'
    }

    return NextResponse.json({
      success: true,
      type,
      prompt: prompts[type as keyof typeof prompts] || prompts.restaurant,
      available_types: Object.keys(prompts)
    })

  } catch (error) {
    console.error('❌ Error getting prompts:', error)
    return NextResponse.json({
      success: false,
      error: 'خطا در دریافت پرامپت‌ها'
    }, { status: 500 })
  }
}
