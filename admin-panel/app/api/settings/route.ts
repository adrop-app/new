import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// دریافت تنظیمات سیستم
export async function GET(request: NextRequest) {
  try {
    let settings = await (prisma as any).settings.findUnique({
      where: { id: 'system' }
    });

    // اگر تنظیمات وجود نداشت، تنظیمات پیش‌فرض ایجاد کن
    if (!settings) {
      settings = await (prisma as any).settings.create({
        data: { id: 'system' }
      });
    }

    return NextResponse.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('خطا در دریافت تنظیمات:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت تنظیمات' },
      { status: 500 }
    );
  }
}

// به‌روزرسانی تنظیمات سیستم
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // حذف فیلدهای سیستمی
    const { id, createdAt, updatedAt, ...updateData } = body;

    const settings = await (prisma as any).settings.upsert({
      where: { id: 'system' },
      update: updateData,
      create: { 
        id: 'system',
        ...updateData 
      }
    });

    return NextResponse.json({
      success: true,
      data: settings,
      message: 'تنظیمات با موفقیت ذخیره شد'
    });
  } catch (error) {
    console.error('خطا در ذخیره تنظیمات:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ذخیره تنظیمات' },
      { status: 500 }
    );
  }
}