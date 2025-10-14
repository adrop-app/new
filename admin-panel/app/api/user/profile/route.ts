import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // در پروژه واقعی، از JWT یا session کاربر فعلی را شناسایی می‌کنیم
    // فعلاً نمونه اطلاعات برمی‌گردانیم
    
    const mockUser = {
      id: 'user-123',
      name: 'کاربر نمونه',
      email: 'user@example.com',
      phone: '09123456789',
      twoFactorEnabled: false,
      twoFactorMethod: null,
      twoFactorSecret: null
    }

    return NextResponse.json({
      success: true,
      user: mockUser
    })

  } catch (error) {
    console.error('❌ User profile error:', error)
    return NextResponse.json({
      success: false,
      error: 'خطا در دریافت اطلاعات کاربر'
    }, { status: 500 })
  }
}
