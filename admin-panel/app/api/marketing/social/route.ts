import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    const where: any = search ? { content: { contains: search, mode: 'insensitive' } } : {};

    const [total, items] = await Promise.all([
      prisma.socialPost.count({ where }),
      prisma.socialPost.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      })
    ]);

  return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت اطلاعات شبکه‌های اجتماعی' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const content = (body.content || '').toString().trim();
    const platform = (body.platform || body.channel || '').toString().trim().toUpperCase();
    if (!content || !platform) {
      return NextResponse.json({ success: false, error: 'محتوا و پلتفرم الزامی است' }, { status: 400 });
    }

    const created = await prisma.socialPost.create({
      data: {
        content,
        channel: platform,
        schedule: body.scheduledAt ? new Date(body.scheduledAt) : null,
        status: body.scheduledAt ? 'SCHEDULED' : 'DRAFT',
        metrics: JSON.stringify({ likes: 0, comments: 0, shares: 0, reach: 0, engagement: 0 })
      }
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد پست' },
      { status: 500 }
    );
  }
}
