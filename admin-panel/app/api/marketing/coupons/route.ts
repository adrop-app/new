import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const toDateOrNull = (v: any) => {
  if (!v || (typeof v === 'string' && v.trim() === '')) return null;
  // Expecting ISO string like YYYY-MM-DD or full ISO. Let DB parse.
  return new Date(v);
};

// GET: دریافت لیست کوپن‌ها (supports both simple and ProTable consumers)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all'; // all, active, inactive, expired
    const type = searchParams.get('type') || 'all'; // all, PERCENTAGE, FIXED_AMOUNT, FREE_SHIPPING

    const where: any = {};
    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (type !== 'all') where.type = type;
    if (status === 'active') where.AND = [{ active: true }, { OR: [{ validTo: null }, { validTo: { gt: new Date() } }] }];
    if (status === 'inactive') where.active = false;
    if (status === 'expired') where.validTo = { lte: new Date() };

    const [total, items] = await Promise.all([
      prisma.marketingCoupon.count({ where }),
      prisma.marketingCoupon.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      })
    ]);

    // Return a shape that works for both simple list consumers and ProTable
    return NextResponse.json({
      success: true,
      data: items,
      coupons: items,
      pagination: { current: page, pageSize: limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('خطا در دریافت کوپن‌ها:', error);
    return NextResponse.json({ success: false, error: 'خطا در دریافت کوپن‌ها' }, { status: 500 });
  }
}

// POST: ایجاد کوپن جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const code = (body.code || '').toString().trim().toUpperCase();
    const name = (body.name || '').toString().trim();
    const type = (body.type || '').toString().trim();
    const value = Number(body.value);
    if (!code || !name || !type || isNaN(value)) {
      return NextResponse.json({ success: false, error: 'فیلدهای الزامی ناقص است' }, { status: 400 });
    }

    const validFrom = body.validFrom ?? body.validDates?.[0] ?? null;
    const validTo = body.validTo ?? body.validDates?.[1] ?? null;

    const created = await prisma.marketingCoupon.create({
      data: {
        code,
        name,
        description: body.description || null,
        type,
        value,
        minOrder: body.minOrder != null && body.minOrder !== '' ? Number(body.minOrder) : null,
        maxDiscount: body.maxDiscount != null && body.maxDiscount !== '' ? Number(body.maxDiscount) : null,
        usageLimit: body.usageLimit != null && body.usageLimit !== '' ? Number(body.usageLimit) : null,
        userUsageLimit: body.userUsageLimit != null && body.userUsageLimit !== '' ? Number(body.userUsageLimit) : 1,
        validFrom: toDateOrNull(validFrom),
        validTo: toDateOrNull(validTo),
        active: body.active !== undefined ? !!body.active : true,
        categories: Array.isArray(body.categories) ? JSON.stringify(body.categories) : (body.categories || '[]'),
        products: Array.isArray(body.products) ? JSON.stringify(body.products) : (body.products || '[]'),
        excludeProducts: Array.isArray(body.excludeProducts) ? JSON.stringify(body.excludeProducts) : (body.excludeProducts || '[]'),
      }
    });

    return NextResponse.json({ success: true, message: 'کوپن با موفقیت ایجاد شد', data: created }, { status: 201 });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ success: false, error: 'کد کوپن قبلاً استفاده شده است' }, { status: 400 });
    }
    console.error('خطا در ایجاد کوپن:', error);
    return NextResponse.json({ success: false, error: 'خطا در ایجاد کوپن' }, { status: 500 });
  }
}
