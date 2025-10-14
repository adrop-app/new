// ===============================================
// 🔗 API برای مدیریت کاربران سیستم (deprecated)
// ===============================================

import { NextRequest, NextResponse } from 'next/server';

// Simple mock data for backward compatibility
const mockUsers = [
  {
    id: '1',
    name: 'مدیر سیستم',
    email: 'admin@restaurant.com',
    role: 'admin',
    status: 'active'
  }
];

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      data: mockUsers,
      total: mockUsers.length
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت کاربران' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: 'این API منسوخ شده است. از Personnel API استفاده کنید.' },
    { status: 410 }
  );
}
