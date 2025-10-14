import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

export async function POST(_request: NextRequest, { params }: RouteParams) {
  try {
    const msg = await prisma.marketingMessage.update({
      where: { id: params.id },
      data: {
        status: 'SCHEDULED',
        scheduledAt: new Date()
      }
    });
    return NextResponse.json({ success: true, data: msg, message: 'پیام برای ارسال برنامه‌ریزی شد' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در زمان‌بندی پیام' }, { status: 500 });
  }
}
