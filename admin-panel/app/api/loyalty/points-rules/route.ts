import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/points-rules - دریافت قوانین امتیازدهی
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const isActive = searchParams.get('isActive');

    const where = {
      ...(category && { category }),
      ...(isActive !== null && { isActive: isActive === 'true' })
    };

    const rules = await prisma.loyaltyPointsRule.findMany({
      where,
      orderBy: [
        { action: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    return NextResponse.json({
      success: true,
      data: rules
    });

  } catch (error) {
    console.error('Error fetching points rules:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت قوانین امتیازدهی' },
      { status: 500 }
    );
  }
}

// POST /api/loyalty/points-rules - ایجاد قانون امتیازدهی جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name,
      description,
      category,
      action,
      pointsPerUnit, // from older clients
      pointsEarned,  // from current UI
      maxPointsPerDay, // from older clients
      multiplier,      // from current UI
      maxUsage,
      priority,
      conditions = {},
      isActive = true
    } = body;

    // اعتبارسنجی حداقلی مطابق UI فعلی
    const resolvedPoints =
      pointsEarned !== undefined ? parseInt(pointsEarned) : parseInt(pointsPerUnit);
    const resolvedMultiplier =
      multiplier !== undefined ? parseFloat(multiplier) : parseFloat(maxPointsPerDay);

    if (!name || !action || isNaN(resolvedPoints as number)) {
      return NextResponse.json(
        { success: false, error: 'فیلدهای الزامی وارد نشده‌اند' },
        { status: 400 }
      );
    }

    const rule = await prisma.loyaltyPointsRule.create({
      data: {
        name,
        description,
        action: action || category, // پشتیبانی از فیلد قدیمی category در صورت نبود action
        pointsEarned: Number.isFinite(resolvedPoints) ? (resolvedPoints as number) : 1,
        conditions: JSON.stringify(conditions || {}),
        multiplier: Number.isFinite(resolvedMultiplier) ? (resolvedMultiplier as number) : 1.0,
        maxUsage: maxUsage !== undefined ? parseInt(maxUsage) : null,
        priority: priority !== undefined ? parseInt(priority) : 0,
        isActive
      }
    });

    return NextResponse.json({
      success: true,
      data: rule,
      message: 'قانون امتیازدهی با موفقیت ایجاد شد'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating points rule:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد قانون امتیازدهی' },
      { status: 500 }
    );
  }
}
