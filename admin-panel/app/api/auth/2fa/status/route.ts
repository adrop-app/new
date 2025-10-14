import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // در پروژه واقعی از دیتابیس خوانده می‌شود
    // فعلاً وضعیت از localStorage فرانت اند خوانده می‌شود
    
    return NextResponse.json({
      success: true,
      enabled: false, // به صورت پیش‌فرض غیرفعال
      methods: {
        app: false,
        sms: false,
        email: false
      },
      message: 'وضعیت 2FA دریافت شد'
    })

  } catch (error) {
    console.error('❌ 2FA Status error:', error)
    return NextResponse.json({
      success: false,
      error: 'خطا در دریافت وضعیت 2FA'
    }, { status: 500 })
  }
}
