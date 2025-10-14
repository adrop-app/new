import { NextRequest, NextResponse } from 'next/server'

// Simple JSON-based AI config that doesn't need database
let aiConfig = {
  quickSuggestions: [
    { id: '1', text: 'منوی امروز چیه؟', category: 'menu' },
    { id: '2', text: 'محبوب‌ترین غذاها', category: 'recommendation' },
    { id: '3', text: 'تخفیف‌های ویژه', category: 'promotion' },
    { id: '4', text: 'غذای گیاهی دارید؟', category: 'menu' },
    { id: '5', text: 'پیشنهاد کمبو', category: 'recommendation' },
    { id: '6', text: 'زمان آماده‌سازی', category: 'info' },
    { id: '7', text: 'نوشیدنی‌های سرد', category: 'menu' },
    { id: '8', text: 'هزینه ارسال چقدر؟', category: 'delivery' }
  ],
  welcomeMessage: 'سلام! چطور می‌تونم کمکتون کنم؟ 🍽️',
  aiPersonality: 'مودب و دوستانه',
  // Force Persian output by default; UI should include this in chat requests
  responseLanguage: 'fa-IR',
  enableVoice: false,
  enableSuggestions: true,
  maxResponseLength: 300,
  typingIndicator: true
}

// AI Configuration endpoint for admin panel
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({ success: true, config: aiConfig })
  } catch (error) {
    console.error('Error fetching AI config:', error)
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت تنظیمات هوش مصنوعی' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { config } = await request.json()
    
    // Update in-memory config
    aiConfig = { ...aiConfig, ...config }

    return NextResponse.json({
      success: true,
      message: 'تنظیمات هوش مصنوعی بروزرسانی شد'
    })

  } catch (error) {
    console.error('Error updating AI config:', error)
    return NextResponse.json(
      { success: false, error: 'خطا در بروزرسانی تنظیمات' },
      { status: 500 }
    )
  }
}