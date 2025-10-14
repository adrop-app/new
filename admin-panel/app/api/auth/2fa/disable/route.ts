import { NextRequest, NextResponse } from 'next/server'

interface DisableRequest {
  method?: 'app' | 'sms' | 'email' | 'all'
}

export async function POST(request: NextRequest) {
  try {
    const body: DisableRequest = await request.json()
    const { method = 'all' } = body

    // console.log('🔐 2FA Disable API called:', { method }) // حذف شد برای امنیت

    // در پروژه واقعی، اینجا از دیتابیس 2FA settings حذف می‌شود
    // فعلاً فقط پیام موفقیت برمی‌گردانیم

    if (method === 'all') {
      return NextResponse.json({
        success: true,
        message: 'همه روش‌های احراز هویت دو مرحله‌ای غیرفعال شد',
        disabled: ['app', 'sms', 'email']
      })
    } else {
      return NextResponse.json({
        success: true,
        message: `احراز هویت ${method === 'app' ? 'اپلیکیشن' : method === 'sms' ? 'پیامکی' : 'ایمیلی'} غیرفعال شد`,
        disabled: [method]
      })
    }

  } catch (error) {
    console.error('❌ 2FA Disable error:', error)
    return NextResponse.json({
      success: false,
      error: 'خطا در غیرفعال کردن احراز هویت دو مرحله‌ای'
    }, { status: 500 })
  }
}
