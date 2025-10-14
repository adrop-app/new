import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/members - دریافت لیست اعضای باشگاه
export async function GET(request: NextRequest) {
  try {
    // همگام‌سازی خودکار: اطمینان از وجود عضویت برای تمام مشتریان
    try {
      // پیدا کردن کمترین سطح فعال یا ایجاد سطح پیش‌فرض برنز
      let defaultTier = await prisma.loyaltyTier.findFirst({
        where: { isActive: true },
        orderBy: { minPoints: 'asc' }
      });
      if (!defaultTier) {
        defaultTier = await prisma.loyaltyTier.create({
          data: {
            name: 'Bronze',
            color: '#cd7f32',
            minPoints: 0,
            maxPoints: null,
            benefits: '[]',
            discountPercent: 0,
            priority: 0,
            isActive: true
          }
        });
      }

      // گرفتن لیست مشتریانی که هنوز عضو باشگاه نیستند
      const existingMemberCustomerIds = await prisma.loyaltyMember.findMany({
        select: { customerId: true }
      }).then(rows => rows.map(r => r.customerId));

      const customersWithoutMembership = await prisma.customer.findMany({
        where: existingMemberCustomerIds.length
          ? { id: { notIn: existingMemberCustomerIds } }
          : {},
        select: { id: true, status: true }
      });

      if (customersWithoutMembership.length) {
        await Promise.all(
          customersWithoutMembership.map(c =>
            prisma.loyaltyMember.create({
              data: {
                customerId: c.id,
                tierId: defaultTier!.id,
                isActive: (c.status || 'Active') === 'Active',
                currentPoints: 0,
                totalEarnedPoints: 0,
                totalSpentPoints: 0
              }
            })
          )
        );
      }
    } catch (syncErr) {
      console.warn('⚠️ Loyalty members auto-sync skipped:', syncErr);
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const tierId = searchParams.get('tierId');
    const isActive = searchParams.get('isActive');

    const skip = (page - 1) * limit;
    
    const where = {
      ...(search && {
        customer: {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { phone: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } }
          ]
        }
      }),
      ...(tierId && { tierId }),
      ...(isActive !== null && { isActive: isActive === 'true' })
    };

    const [members, total] = await Promise.all([
      prisma.loyaltyMember.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: {
            select: {
              name: true,
              phone: true,
              email: true,
              avatar: true
            }
          },
          tier: {
            select: {
              name: true,
              color: true,
              icon: true,
              benefits: true
            }
          },
          _count: {
            select: {
              pointsTransactions: true,
              rewardRedemptions: true
            }
          }
        },
        orderBy: [
          { currentPoints: 'desc' },
          { joinedAt: 'desc' }
        ]
      }),
      prisma.loyaltyMember.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: members,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching loyalty members:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت اعضای باشگاه' },
      { status: 500 }
    );
  }
}

// POST /api/loyalty/members - ثبت عضو جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerId, tierId, initialPoints = 0 } = body;

    // بررسی وجود مشتری
    const customer = await prisma.customer.findUnique({
      where: { id: customerId }
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, error: 'مشتری یافت نشد' },
        { status: 404 }
      );
    }

    // بررسی عضو نبودن قبلی
    const existingMember = await prisma.loyaltyMember.findUnique({
      where: { customerId }
    });

    if (existingMember) {
      return NextResponse.json(
        { success: false, error: 'این مشتری قبلاً عضو باشگاه است' },
        { status: 400 }
      );
    }

    // تعیین سطح مناسب بر اساس امتیاز اولیه
    let finalTierId = tierId;
    if (!finalTierId && initialPoints > 0) {
      const tier = await prisma.loyaltyTier.findFirst({
        where: {
          minPoints: { lte: initialPoints },
          OR: [
            { maxPoints: null },
            { maxPoints: { gte: initialPoints } }
          ],
          isActive: true
        },
        orderBy: { minPoints: 'desc' }
      });
      finalTierId = tier?.id;
    }

    // اگر هنوز سطحی تعیین نشده، پایین‌ترین سطح را انتخاب کن
    if (!finalTierId) {
      const defaultTier = await prisma.loyaltyTier.findFirst({
        where: { isActive: true },
        orderBy: { minPoints: 'asc' }
      });
      finalTierId = defaultTier?.id;
    }

    const member = await prisma.loyaltyMember.create({
      data: {
        customerId,
        tierId: finalTierId,
        currentPoints: initialPoints,
        totalEarnedPoints: initialPoints,
        isActive: true
      },
      include: {
        customer: {
          select: {
            name: true,
            phone: true,
            email: true
          }
        },
        tier: {
          select: {
            name: true,
            color: true
          }
        }
      }
    });

    // اگر امتیاز اولیه وجود داشت، تراکنش ایجاد کن
    if (initialPoints > 0) {
      await prisma.loyaltyPointsTransaction.create({
        data: {
          memberId: member.id,
          points: initialPoints,
          type: 'EARNED',
          reason: 'امتیاز خوش‌آمدگویی',
          details: JSON.stringify({ type: 'WELCOME_BONUS' }),
          orderId: null
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: member,
      message: 'عضو جدید با موفقیت ثبت شد'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating loyalty member:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ثبت عضو جدید' },
      { status: 500 }
    );
  }
}
