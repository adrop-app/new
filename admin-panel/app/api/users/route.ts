import { NextRequest, NextResponse } from 'next/server';
import { 
  getAllUsers, 
  createUser, 
  updateUser, 
  deleteUser, 
  verifyAuthToken,
  hasPermission 
} from '@/lib/users';

// Helper function to get authenticated user
function getAuthenticatedUser(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value || 
               request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return null;
  }

  const authResult = verifyAuthToken(token);
  return authResult.success ? authResult.user : null;
}

// GET /api/users - دریافت لیست کاربران
export async function GET(request: NextRequest) {
  try {
    // بررسی احراز هویت
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    // بررسی دسترسی
    if (!hasPermission(currentUser, 'users.read') && currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'عدم دسترسی کافی' },
        { status: 403 }
      );
    }

    const users = getAllUsers();
    
    return NextResponse.json({
      users: users,
      total: users.length,
      message: 'لیست کاربران دریافت شد'
    });

  } catch (error: any) {
    console.error('خطا در دریافت کاربران:', error);
    return NextResponse.json(
      { message: 'خطای داخلی سرور' },
      { status: 500 }
    );
  }
}

// POST /api/users - ایجاد کاربر جدید
export async function POST(request: NextRequest) {
  try {
    // بررسی احراز هویت
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    // بررسی دسترسی
    if (!hasPermission(currentUser, 'users.create') && currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'عدم دسترسی کافی' },
        { status: 403 }
      );
    }

    const userData = await request.json();
    const result = await createUser(userData);

    if (!result.success) {
      return NextResponse.json(
        { message: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      user: result.user,
      message: result.message
    }, { status: 201 });

  } catch (error: any) {
    console.error('خطا در ایجاد کاربر:', error);
    return NextResponse.json(
      { message: 'خطای داخلی سرور' },
      { status: 500 }
    );
  }
}

// PUT /api/users - به‌روزرسانی کاربر
export async function PUT(request: NextRequest) {
  try {
    // بررسی احراز هویت
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json(
        { message: 'شناسه کاربر الزامی است' },
        { status: 400 }
      );
    }

    // بررسی دسترسی
    const canEditOthers = hasPermission(currentUser, 'users.update') || currentUser.role === 'ADMIN';
    const isEditingSelf = currentUser.id === userId;

    if (!canEditOthers && !isEditingSelf) {
      return NextResponse.json(
        { message: 'عدم دسترسی کافی' },
        { status: 403 }
      );
    }

    const updateData = await request.json();
    const result = await updateUser(userId, updateData);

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
    console.error('خطا در به‌روزرسانی کاربر:', error);
    return NextResponse.json(
      { message: 'خطای داخلی سرور' },
      { status: 500 }
    );
  }
}

// DELETE /api/users - حذف کاربر
export async function DELETE(request: NextRequest) {
  try {
    // بررسی احراز هویت
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json(
        { message: 'شناسه کاربر الزامی است' },
        { status: 400 }
      );
    }

    // بررسی دسترسی
    if (!hasPermission(currentUser, 'users.delete') && currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'عدم دسترسی کافی' },
        { status: 403 }
      );
    }

    // بررسی عدم حذف خود
    if (currentUser.id === userId) {
      return NextResponse.json(
        { message: 'نمی‌توانید خودتان را حذف کنید' },
        { status: 400 }
      );
    }

    const result = deleteUser(userId);

    if (!result.success) {
      return NextResponse.json(
        { message: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: result.message
    });

  } catch (error: any) {
    console.error('خطا در حذف کاربر:', error);
    return NextResponse.json(
      { message: 'خطای داخلی سرور' },
      { status: 500 }
    );
  }
}
