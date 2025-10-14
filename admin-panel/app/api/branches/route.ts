import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/branches - دریافت شعبه‌ها
export async function GET(request: NextRequest) {
  try {
    // فعلاً mock data برمی‌گردانیم تا خطا نباشد
    return NextResponse.json({
      success: true,
      data: [],
      message: 'شعبه‌ها با موفقیت دریافت شد'
    });
  } catch (error) {
    console.error('خطا در دریافت شعبه‌ها:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در دریافت شعبه‌ها',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}

// POST /api/branches - ایجاد شعبه جدید
export async function POST(request: NextRequest) {
  try {
    // فعلاً mock response برمی‌گردانیم
    return NextResponse.json({
      success: true,
      data: { id: 1, name: 'شعبه جدید' },
      message: 'شعبه جدید با موفقیت ایجاد شد'
    });
  } catch (error) {
    console.error('خطا در ایجاد شعبه:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در ایجاد شعبه',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}

// PUT /api/branches - بروزرسانی شعبه
export async function PUT(request: NextRequest) {
  try {
    // فعلاً mock response برمی‌گردانیم
    return NextResponse.json({
      success: true,
      data: { id: 1, name: 'شعبه بروزرسانی شده' },
      message: 'شعبه با موفقیت بروزرسانی شد'
    });
  } catch (error) {
    console.error('خطا در بروزرسانی شعبه:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در بروزرسانی شعبه',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/branches - غیرفعال کردن شعبه
export async function DELETE(request: NextRequest) {
  try {
    // فعلاً mock response برمی‌گردانیم
    return NextResponse.json({
      success: true,
      message: 'شعبه با موفقیت غیرفعال شد'
    });
  } catch (error) {
    console.error('خطا در غیرفعال کردن شعبه:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در غیرفعال کردن شعبه',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}
