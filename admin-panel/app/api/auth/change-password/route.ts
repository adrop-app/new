import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyAuthToken, changeUserPassword } from '@/lib/users'

interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export async function POST(request: NextRequest) {
  try {
    const body: ChangePasswordRequest = await request.json()
    const { currentPassword, newPassword } = body

    // Validation
    if (!currentPassword || !newPassword) {
      return NextResponse.json({
        success: false,
        error: 'رمز عبور فعلی و جدید مورد نیاز است'
      }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({
        success: false,
        error: 'رمز عبور جدید باید حداقل 6 کاراکتر باشد'
      }, { status: 400 })
    }

    // Get token from cookies or Authorization header
    const cookieStore = cookies()
    const cookieToken = cookieStore.get('auth_token')?.value
    const headerToken = request.headers.get('authorization')?.replace('Bearer ', '')
    const token = cookieToken || headerToken

    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'توکن احراز هویت یافت نشد'
      }, { status: 401 })
    }

    // Verify token and get user
    const tokenData = verifyAuthToken(token)
    if (!tokenData.success || !tokenData.user) {
      console.log('❌ Invalid token')
      return NextResponse.json({
        success: false,
        error: 'توکن نامعتبر است'
      }, { status: 401 })
    }

    console.log('🔍 Before password change - User:', tokenData.user.email)
    
    // Change password
    const result = await changeUserPassword(tokenData.user.id, currentPassword, newPassword)
    
    console.log('🔄 Password change result:', result)
    
    if (!result.success) {
      console.log('❌ Password change failed:', result.error)
      return NextResponse.json({
        success: false,
        error: result.error || 'خطا در تغییر رمز عبور'
      }, { status: 400 })
    }

    console.log('✅ Password changed successfully')
    return NextResponse.json({
      success: true,
      message: 'رمز عبور با موفقیت تغییر کرد'
    })

  } catch (error) {
    console.error('خطا در تغییر رمز عبور:', error)
    return NextResponse.json({
      success: false,
      error: 'خطای سرور'
    }, { status: 500 })
  }
}
