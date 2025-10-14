import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: list segments (optional search and active filter)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const active = searchParams.get('active'); // 'true' | 'false' | null

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (active === 'true') where.active = true;
    if (active === 'false') where.active = false;

    const items = await prisma.marketingSegment.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در دریافت بخش‌ها' },
      { status: 500 }
    );
  }
}

// POST: create segment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = (body.name || '').toString().trim();
    if (!name) return NextResponse.json({ error: 'نام بخش الزامی است' }, { status: 400 });

    const created = await prisma.marketingSegment.create({
      data: {
        name,
        description: body.description || null,
        conditions: Array.isArray(body.conditions) ? JSON.stringify(body.conditions) : (body.conditions || '[]'),
        memberCount: 0,
        active: body.active !== undefined ? !!body.active : true
      }
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در ایجاد بخش' },
      { status: 500 }
    );
  }
}
