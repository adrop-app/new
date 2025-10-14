import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    const where: any = search ? { name: { contains: search, mode: 'insensitive' } } : {};
    const [total, items] = await Promise.all([
      prisma.campaign.count({ where }),
      prisma.campaign.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit })
    ]);

  return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در دریافت کمپین‌ها' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = (body.name || '').toString().trim();
    const channel = (body.channel || '').toString().trim();
    const content = (body.content || '').toString().trim();
    if (!name || !channel || !content) {
      return NextResponse.json({ success: false, error: 'فیلدهای الزامی ناقص است' }, { status: 400 });
    }

    const created = await prisma.campaign.create({
      data: ({
        name,
        channel,
        content,
    config: JSON.stringify(body.config || {}),
        targets: JSON.stringify(body.targets || []),
        schedule: body.schedule ? new Date(body.schedule) : null,
        budget: body.budget != null && body.budget !== '' ? Number(body.budget) : null,
        status: body.status || 'DRAFT',
        metrics: JSON.stringify(body.metrics || { impressions: 0, clicks: 0, conversions: 0, revenue: 0 })
      } as any)
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در ایجاد کمپین' }, { status: 500 });
  }
}
