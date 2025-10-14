import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/campaigns - دریافت لیست کمپین‌ها
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const skip = (page - 1) * limit;
    
    const where = {
      ...(status && { status }),
      ...(type && { type })
    };

    const [campaigns, total] = await Promise.all([
      prisma.loyaltyCampaign.findMany({
        where,
        skip,
        take: limit,
        include: {
          missions: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.loyaltyCampaign.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: campaigns,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت کمپین‌ها' },
      { status: 500 }
    );
  }
}

// POST /api/loyalty/campaigns - ایجاد کمپین جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name,
      description,
      type,
      startDate,
      endDate,
      targetAudience = {},
      rewards = {},
      rules = {},
      status = 'DRAFT'
    } = body;

    if (!name || !type || !startDate) {
      return NextResponse.json(
        { success: false, error: 'نام، نوع و تاریخ شروع الزامی است' },
        { status: 400 }
      );
    }

    const campaign = await prisma.loyaltyCampaign.create({
      data: {
        title: name,
        description,
        type,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to 30 days from now
        bonusPoints: rewards?.points || 0,
        bonusMultiplier: rewards?.multiplier || 1.0,
        conditions: JSON.stringify(rules || {}),
        maxParticipants: rewards?.maxParticipants || null,
        isActive: status === 'ACTIVE'
      }
    });

    return NextResponse.json({
      success: true,
      data: campaign,
      message: 'کمپین جدید با موفقیت ایجاد شد'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد کمپین' },
      { status: 500 }
    );
  }
}
