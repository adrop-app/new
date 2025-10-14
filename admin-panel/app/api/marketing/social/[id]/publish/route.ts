import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

export async function POST(_request: NextRequest, { params }: RouteParams) {
  try {
    const post = await prisma.socialPost.update({
      where: { id: params.id },
      data: {
        status: 'PUBLISHED',
        schedule: null
      }
    });
    return NextResponse.json({ success: true, data: post, message: 'پست منتشر شد' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در انتشار پست' }, { status: 500 });
  }
}
