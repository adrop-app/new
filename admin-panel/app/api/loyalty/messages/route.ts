import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/messages - دریافت پیام‌ها
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const skip = (page - 1) * limit;
    
    const where = {
      ...(type && { type }),
      ...(status && { status })
    };

    const [messages, total] = await Promise.all([
      prisma.loyaltyMessage.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.loyaltyMessage.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت پیام‌ها' },
      { status: 500 }
    );
  }
}

// POST /api/loyalty/messages - ایجاد پیام جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      title,
      content,
      type,
      targetAudience = {},
      scheduledFor,
      isAutomatic = false
    } = body;

    if (!title || !content || !type) {
      return NextResponse.json(
        { success: false, error: 'عنوان، محتوا و نوع پیام الزامی است' },
        { status: 400 }
      );
    }

    const message = await prisma.loyaltyMessage.create({
      data: {
        title,
        content,
        type,
        targetType: targetAudience?.type || 'ALL',
        targetTiers: JSON.stringify(targetAudience?.tiers || []),
        targetMembers: JSON.stringify(targetAudience?.members || []),
        scheduledAt: scheduledFor ? new Date(scheduledFor) : null,
        status: scheduledFor ? 'SCHEDULED' : 'DRAFT',
        isAutomatic,
        totalRecipients: 0,
        successCount: 0,
        failedCount: 0
      }
    });

    return NextResponse.json({
      success: true,
      data: message,
      message: 'پیام جدید با موفقیت ایجاد شد'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد پیام' },
      { status: 500 }
    );
  }
}
