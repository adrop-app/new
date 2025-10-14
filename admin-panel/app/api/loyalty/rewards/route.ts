import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/rewards - دریافت لیست جوایز
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const isActive = searchParams.get('isActive');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const skip = (page - 1) * limit;
    
    const where = {
      ...(type && { type }),
      ...(isActive !== null && { isActive: isActive === 'true' })
    };

    const [rewards, total] = await Promise.all([
      prisma.loyaltyReward.findMany({
        where,
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              redemptions: true
            }
          }
        },
        orderBy: [
          { pointsCost: 'asc' },
          { createdAt: 'desc' }
        ]
      }),
      prisma.loyaltyReward.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: rewards,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching rewards:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت جوایز' },
      { status: 500 }
    );
  }
}

// POST /api/loyalty/rewards - ایجاد جایزه جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Accept both legacy and current UI field names
    const {
      name,
      title,
      description,
      type,
      value,
      pointsCost,
      availableQuantity,
      maxQuantity,
      validFrom,
      validTo,
      validUntil,
      conditions = {},
      termsConditions,
      minTierRequired,
      maxUsagePerMember,
      image,
      priority,
      isActive = true
    } = body;

    // اعتبارسنجی
    // Validation: require title/name, type and pointsCost
    if (!(title || name) || !type || pointsCost === undefined) {
      return NextResponse.json(
        { success: false, error: 'نام، نوع و هزینه امتیاز الزامی است' },
        { status: 400 }
      );
    }

    const reward = await prisma.loyaltyReward.create({
      data: {
        title: title || name,
        description,
        type,
        value: value ? parseFloat(value) : 0,
        pointsCost: typeof pointsCost === 'string' ? parseInt(pointsCost) : pointsCost,
        maxQuantity: (maxQuantity ?? availableQuantity) ? parseInt(maxQuantity ?? availableQuantity) : null,
        usedQuantity: 0,
        validFrom: validFrom ? new Date(validFrom) : null,
        validUntil: (validUntil ?? validTo) ? new Date(validUntil ?? validTo) : null,
        termsConditions: typeof termsConditions === 'object'
          ? JSON.stringify(termsConditions)
          : (termsConditions ?? (Object.keys(conditions || {}).length ? JSON.stringify(conditions) : null)),
        minTierRequired: minTierRequired ?? null,
        maxUsagePerMember: maxUsagePerMember ? parseInt(maxUsagePerMember) : null,
        image: image ?? null,
        priority: typeof priority === 'number' ? priority : (priority ? parseInt(priority) : 0),
        isActive: !!isActive
      }
    });

    return NextResponse.json({
      success: true,
      data: reward,
      message: 'جایزه جدید با موفقیت ایجاد شد'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating reward:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد جایزه' },
      { status: 500 }
    );
  }
}
