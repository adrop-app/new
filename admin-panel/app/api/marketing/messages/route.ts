import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    const where: any = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { content: { contains: search, mode: 'insensitive' } }
          ]
        }
      : {};

  const [total, items] = await Promise.all([
      prisma.marketingMessage.count({ where }),
      prisma.marketingMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      })
    ]);

  // Return raw array for backward compatibility with existing UI
  return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت پیام‌ها' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = (body.title || '').toString().trim();
    const content = (body.content || '').toString().trim();
    const channel = (body.channel || '').toString().trim();
    if (!title || !content || !channel) {
      return NextResponse.json({ success: false, error: 'فیلدهای الزامی ناقص است' }, { status: 400 });
    }

    const created = await prisma.marketingMessage.create({
      data: {
        title,
        content,
        channel,
        templateType: body.templateType || null,
        recipients: Array.isArray(body.recipients) ? JSON.stringify(body.recipients) : (body.recipients || '[]'),
        segmentTargets: Array.isArray(body.segmentTargets) ? JSON.stringify(body.segmentTargets) : (body.segmentTargets || '[]'),
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
        status: body.status || 'DRAFT'
      }
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد پیام' },
      { status: 500 }
    );
  }
}
