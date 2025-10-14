import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - دریافت لیست سطوح وفاداری
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const isActive = searchParams.get('isActive');

    const skip = (page - 1) * limit;
    
    const where = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } }
        ]
      }),
      ...(isActive && { isActive: isActive === 'true' })
    };

    const [tiers, total] = await Promise.all([
      prisma.loyaltyTier.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { priority: 'asc' },
          { minPoints: 'asc' }
        ],
        include: {
          _count: {
            select: { members: true }
          }
        }
      }),
      prisma.loyaltyTier.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: tiers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching loyalty tiers:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت سطوح وفاداری' },
      { status: 500 }
    );
  }
}

// POST - ایجاد سطح وفاداری جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name,
      nameEn,
      nameAr,
      description,
      color = '#1890ff',
      icon,
      minPoints,
      maxPoints,
      benefits = [],
      discountPercent = 0,
      priority = 0,
      isActive = true
    } = body;

    // بررسی تکراری نبودن نام
    const existingTier = await prisma.loyaltyTier.findUnique({
      where: { name }
    });

    if (existingTier) {
      return NextResponse.json(
        { success: false, error: 'نام این سطح قبلاً ثبت شده است' },
        { status: 400 }
      );
    }

    // بررسی overlap نکردن بازه امتیازات
    if (minPoints !== undefined && maxPoints !== undefined) {
      const overlappingTier = await prisma.loyaltyTier.findFirst({
        where: {
          OR: [
            {
              AND: [
                { minPoints: { lte: minPoints } },
                { maxPoints: { gte: minPoints } }
              ]
            },
            {
              AND: [
                { minPoints: { lte: maxPoints } },
                { maxPoints: { gte: maxPoints } }
              ]
            }
          ]
        }
      });

      if (overlappingTier) {
        return NextResponse.json(
          { success: false, error: 'بازه امتیازات با سطح دیگری تداخل دارد' },
          { status: 400 }
        );
      }
    }

    const tier = await prisma.loyaltyTier.create({
      data: {
        name,
        nameEn,
        nameAr,
        description,
        color,
        icon,
        minPoints: minPoints || 0,
        maxPoints,
        benefits: JSON.stringify(benefits),
        discountPercent,
        priority,
        isActive
      }
    });

    return NextResponse.json({
      success: true,
      data: tier,
      message: 'سطح وفاداری با موفقیت ایجاد شد'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating loyalty tier:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد سطح وفاداری' },
      { status: 500 }
    );
  }
}
