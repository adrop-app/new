import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json();
    const updated = await prisma.marketingMessage.update({
      where: { id: params.id },
      data: {
        title: body.title,
        content: body.content,
        channel: body.channel,
        templateType: body.templateType ?? undefined,
        recipients: Array.isArray(body.recipients) ? JSON.stringify(body.recipients) : body.recipients,
        segmentTargets: Array.isArray(body.segmentTargets) ? JSON.stringify(body.segmentTargets) : body.segmentTargets,
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
        status: body.status || undefined
      }
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در ویرایش پیام' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    await prisma.marketingMessage.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: 'پیام حذف شد' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در حذف پیام' }, { status: 500 });
  }
}
