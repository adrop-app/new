import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST: اعتبارسنجی کوپن
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, orderAmount } = body;

    if (!code) {
      return NextResponse.json({ error: 'کد کوپن الزامی است', valid: false }, { status: 400 });
    }

    const coupon = await prisma.marketingCoupon.findFirst({ where: { code: code.toUpperCase() } });
    if (!coupon) {
      return NextResponse.json({ valid: false, error: 'کد کوپن معتبر نیست', code: 'INVALID_CODE' });
    }

    if (!coupon.active) {
      return NextResponse.json({ valid: false, error: 'این کوپن غیرفعال است', code: 'INACTIVE_COUPON' });
    }

    const now = new Date();
    if (coupon.validFrom && now < coupon.validFrom) {
      return NextResponse.json({ valid: false, error: 'این کوپن هنوز فعال نشده است', code: 'NOT_STARTED', validFrom: coupon.validFrom });
    }
    if (coupon.validTo && now > coupon.validTo) {
      return NextResponse.json({ valid: false, error: 'این کوپن منقضی شده است', code: 'EXPIRED', validTo: coupon.validTo });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ valid: false, error: 'ظرفیت استفاده از این کوپن تمام شده است', code: 'USAGE_LIMIT_EXCEEDED', usageLimit: coupon.usageLimit, usedCount: coupon.usedCount });
    }

    if (coupon.minOrder && orderAmount && orderAmount < coupon.minOrder) {
      return NextResponse.json({ valid: false, error: `حداقل مبلغ سفارش برای این کوپن ${coupon.minOrder.toLocaleString()} تومان است`, code: 'MIN_ORDER_NOT_MET', minOrder: coupon.minOrder, currentOrder: orderAmount });
    }

    let discountAmount = 0;
    let discountType = coupon.type;
    if (orderAmount) {
      switch (coupon.type) {
        case 'PERCENTAGE': {
          discountAmount = (orderAmount * coupon.value) / 100;
          if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) discountAmount = coupon.maxDiscount;
          break;
        }
        case 'FIXED_AMOUNT':
          discountAmount = Math.min(coupon.value, orderAmount);
          break;
        case 'FREE_SHIPPING':
          discountAmount = 0;
          break;
      }
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        name: coupon.name,
        description: coupon.description,
        type: coupon.type,
        value: coupon.value,
        maxDiscount: coupon.maxDiscount
      },
      discount: { amount: discountAmount, type: discountType, percentage: coupon.type === 'PERCENTAGE' ? coupon.value : null },
      message: `کوپن "${coupon.name}" با موفقیت اعمال شد`
    });
  } catch (error) {
    console.error('خطا در اعتبارسنجی کوپن:', error);
    return NextResponse.json({ error: 'خطا در اعتبارسنجی کوپن', valid: false }, { status: 500 });
  }
}
