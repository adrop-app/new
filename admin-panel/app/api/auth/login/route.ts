import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, verifyAuthToken, getAllUsers } from '@/lib/users';

// POST /api/auth/login - ورود کاربر
export async function POST(request: NextRequest) {
  try {
    // console.log('🔍 Login API called'); // حذف شد برای امنیت
    
    const body = await request.json();
    const { email, password, remember } = body;

    // console.log('📋 Login attempt:', { email, hasPassword: !!password }); // حذف شد برای امنیت

    const result = await authenticateUser({ email, password, remember });

    if (!result.success) {
      // console.log('❌ Login failed:', result.message); // حذف شد برای امنیت
      return NextResponse.json(
        { message: result.message },
        { status: 401 }
      );
    }

    // console.log('✅ Login successful for:', result.user?.name); // حذف شد برای امنیت

    // Create response
    const response = NextResponse.json({
      message: result.message,
      user: result.user,
      token: result.token,
    });

    // Set cookie for authentication
    const cookieExpiry = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days or 1 day in seconds
    
    response.cookies.set('auth_token', result.token!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: cookieExpiry,
      path: '/'
    });

    // console.log('🍪 Auth cookie set'); // حذف شد برای امنیت
    return response;

  } catch (error: any) {
    // console.error('🚨 Login error:', error); // حذف شد برای امنیت
    return NextResponse.json(
      { message: 'خطای سرور' },
      { status: 500 }
    );
  }
}

// GET /api/auth/login - بررسی وضعیت لاگین (برای تست)
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      message: 'Authentication endpoint is working',
      users: getAllUsers().map(u => ({ email: u.email, name: u.name, role: u.role })),
      status: 'OK'
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: 'خطای سرور', error: error.message },
      { status: 500 }
    );
  }
}