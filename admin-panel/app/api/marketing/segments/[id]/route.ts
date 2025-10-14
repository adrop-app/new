import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const item = await prisma.marketingSegment.findUnique({ where: { id: params.id } });
    if (!item) return NextResponse.json({ error: 'بخش پیدا نشد' }, { status: 404 });
    return NextResponse.json(item);
  } catch (e) {
    return NextResponse.json({ error: 'خطا در دریافت بخش' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json();
    const data: any = {};
    if (body.name != null) data.name = body.name;
    if (body.description !== undefined) data.description = body.description;
    if (body.conditions !== undefined) data.conditions = Array.isArray(body.conditions) ? JSON.stringify(body.conditions) : body.conditions;
    if (typeof body.active === 'boolean') data.active = !!body.active;

    const updated = await prisma.marketingSegment.update({ where: { id: params.id }, data });
    return NextResponse.json(updated);
  } catch (e: any) {
    if (e?.code === 'P2025') return NextResponse.json({ error: 'بخش پیدا نشد' }, { status: 404 });
    return NextResponse.json({ error: 'خطا در ویرایش بخش' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    await prisma.marketingSegment.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    if (e?.code === 'P2025') return NextResponse.json({ error: 'بخش پیدا نشد' }, { status: 404 });
    return NextResponse.json({ error: 'خطا در حذف بخش' }, { status: 500 });
  }
}
