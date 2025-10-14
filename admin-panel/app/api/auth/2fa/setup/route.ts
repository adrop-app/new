import { NextRequest, NextResponse } from 'next/server'
import speakeasy from 'speakeasy'

interface SetupRequest {
  method: 'sms' | 'email' | 'app'
  userId?: string
  contact?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: SetupRequest = await request.json()
    const { method, userId = 'demo-user', contact } = body

    // console.log('🔐 2FA Setup API called:', { method, userId }) // حذف شد برای امنیت

    if (method === 'app') {
      // تولید secret key برای اپلیکیشن احراز هویت
      const secret = speakeasy.generateSecret({
        name: `A-DROP:${userId}`,
        issuer: 'A-DROP',
        length: 20 // کوتاه‌تر برای جلوگیری از QR Code طولانی
      })

      // استفاده از otpauth_url به جای تولید Data URL
      const qrCodeText = secret.otpauth_url!

      return NextResponse.json({
        success: true,
        method: 'app',
        // secret: secret.base32, // حذف شد برای امنیت - فقط در QR code ارسال می‌شود
        qrCode: qrCodeText, // URL ساده به جای Data URL
        manualEntryKey: secret.base32, // فقط برای manual entry
        // otpauth_url: secret.otpauth_url // حذف شد برای امنیت
      })
    }

    if (method === 'sms') {
      // در پروژه واقعی، اینجا SMS ارسال می‌شود
      // console.log('📱 Sending SMS to:', contact) // حذف شد برای امنیت
      
      // کد تست ثابت برای نمایش
      const testCode = '123456'
      
      // در پروژه واقعی، این کد در دیتابیس ذخیره می‌شود
      // console.log('📱 SMS Test Code:', testCode) // حذف شد برای امنیت

      return NextResponse.json({
        success: true,
        method: 'sms',
        message: 'کد تأیید به شماره تلفن شما ارسال شد',
        // فقط برای تست - در production حذف شود
        testCode: testCode,
        note: 'برای تست از کد 123456 استفاده کنید'
      })
    }

    if (method === 'email') {
      // در پروژه واقعی، اینجا ایمیل ارسال می‌شود
      // console.log('📧 Sending email to:', contact) // حذف شد برای امنیت
      
      // کد تست ثابت برای نمایش
      const testCode = '123456'
      
      // در پروژه واقعی، این کد در دیتابیس ذخیره می‌شود
      // console.log('📧 Email Test Code:', testCode) // حذف شد برای امنیت

      return NextResponse.json({
        success: true,
        method: 'email',
        message: 'کد تأیید به ایمیل شما ارسال شد',
        // فقط برای تست - در production حذف شود
        testCode: testCode,
        note: 'برای تست از کد 123456 استفاده کنید'
      })
    }

    return NextResponse.json({
      success: false,
      error: 'روش نامعتبر'
    }, { status: 400 })

  } catch (error) {
    console.error('❌ 2FA Setup error:', error)
    return NextResponse.json({
      success: false,
      error: 'خطا در راه‌اندازی احراز هویت دو مرحله‌ای'
    }, { status: 500 })
  }
}
