import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const seg = await prisma.marketingSegment.findUnique({ where: { id: params.id } });
    if (!seg) return NextResponse.json({ error: 'بخش پیدا نشد' }, { status: 404 });

    // For now, return a small mock preview; can be replaced with real query later
    const preview = [
      { id: 'c1', name: 'کاربر نمونه ۱', email: 'user1@example.com', orderCount: 5, totalSpent: 1200000, lastOrderDate: '2025-08-15' },
      { id: 'c2', name: 'کاربر نمونه ۲', email: 'user2@example.com', orderCount: 12, totalSpent: 5400000, lastOrderDate: '2025-07-28' },
      { id: 'c3', name: 'کاربر نمونه ۳', email: 'user3@example.com', orderCount: 0, totalSpent: 0, lastOrderDate: null }
    ];
    return NextResponse.json(preview);
  } catch (e) {
    return NextResponse.json({ error: 'خطا در دریافت پیش‌نمایش' }, { status: 500 });
  }
}
