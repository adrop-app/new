import { NextRequest, NextResponse } from 'next/server'
import { verifyAuthToken, updateUser, verifyPassword, findUserById } from '@/lib/users'

// GET /api/auth/profile - دریافت پروفایل کاربر
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value || 
                 request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const authResult = verifyAuthToken(token);

    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: authResult.user,
      message: 'پروفایل کاربر دریافت شد'
    });

  } catch (error: any) {
    console.error('خطا در دریافت پروفایل:', error);
    return NextResponse.json(
      { message: 'خطای داخلی سرور' },
      { status: 500 }
    );
  }
}

// PUT /api/auth/profile - به‌روزرسانی پروفایل کاربر
export async function PUT(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value || 
                 request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const authResult = verifyAuthToken(token);

    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const updateData = await request.json();
    const { currentPassword, newPassword, ...profileData } = updateData;

    // اگر رمز عبور جدید ارسال شده، رمز فعلی را تایید کنیم
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { message: 'رمز عبور فعلی الزامی است' },
          { status: 400 }
        );
      }

      // پیدا کردن کاربر کامل (با رمز عبور) برای تایید
      const fullUser = findUserById(authResult.user.id);
      
      if (!fullUser) {
        return NextResponse.json(
          { message: 'کاربر یافت نشد' },
          { status: 404 }
        );
      }

      const isCurrentPasswordValid = await verifyPassword(fullUser, currentPassword);
      if (!isCurrentPasswordValid) {
        return NextResponse.json(
          { message: 'رمز عبور فعلی اشتباه است' },
          { status: 400 }
        );
      }

      profileData.password = newPassword;
    }

    const result = await updateUser(authResult.user.id, profileData);

    if (!result.success) {
      return NextResponse.json(
        { message: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      user: result.user,
      message: result.message
    });

  } catch (error: any) {
    console.error('خطا در به‌روزرسانی پروفایل:', error);
    return NextResponse.json(
      { message: 'خطای داخلی سرور' },
      { status: 500 }
    );
  }
}
