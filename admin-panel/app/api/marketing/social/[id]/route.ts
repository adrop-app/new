import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json();
    const updated = await prisma.socialPost.update({
      where: { id: params.id },
      data: {
        content: body.content,
        channel: body.platform ? String(body.platform).toUpperCase() : body.channel,
        schedule: body.scheduledAt ? new Date(body.scheduledAt) : null,
        status: body.status || undefined
      }
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در ویرایش پست' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    await prisma.socialPost.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: 'پست حذف شد' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در حذف پست' }, { status: 500 });
  }
}
