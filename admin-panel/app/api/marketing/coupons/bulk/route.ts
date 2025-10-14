import { NextRequest, NextResponse } from 'next/server';

// Define the coupon interface
interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  type: string;
  value: number;
  minOrder: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  userUsageLimit: number;
  usedCount: number;
  validFrom: string | null;
  validTo: string | null;
  active: boolean;
  categories: string;
  products: string;
  excludeProducts: string;
  createdAt: string;
  updatedAt: string;
}

// Sample coupons data (same as in route.ts - in real app this would be in database)
let sampleCoupons: Coupon[] = [
  {
    id: '1',
    code: 'SUMMER2024',
    name: 'تخفیف تابستانه',
    description: 'تخفیف ویژه برای فصل تابستان تا 50%',
    type: 'PERCENTAGE',
    value: 25,
    minOrder: 100000,
    maxDiscount: 50000,
    usageLimit: 1000,
    userUsageLimit: 1,
    usedCount: 342,
    validFrom: '2024-06-01T00:00:00.000Z',
    validTo: '2024-08-31T23:59:59.000Z',
    active: true,
    categories: 'غذای سریع,نوشیدنی',
    products: '',
    excludeProducts: '',
    createdAt: '2024-06-01T10:00:00.000Z',
    updatedAt: '2024-08-15T14:30:00.000Z'
  }
];

// POST: عملیات گروهی روی کوپن‌ها
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, couponIds, data } = body;

    if (!action || !couponIds || !Array.isArray(couponIds)) {
      return NextResponse.json(
        { error: 'داده‌های ورودی نامعتبر' },
        { status: 400 }
      );
    }

    let affectedCoupons: Coupon[] = [];
    let successCount = 0;

    switch (action) {
      case 'activate':
        for (const id of couponIds) {
          const couponIndex = sampleCoupons.findIndex(c => c.id === id);
          if (couponIndex !== -1) {
            sampleCoupons[couponIndex].active = true;
            sampleCoupons[couponIndex].updatedAt = new Date().toISOString();
            affectedCoupons.push(sampleCoupons[couponIndex]);
            successCount++;
          }
        }
        break;

      case 'deactivate':
        for (const id of couponIds) {
          const couponIndex = sampleCoupons.findIndex(c => c.id === id);
          if (couponIndex !== -1) {
            sampleCoupons[couponIndex].active = false;
            sampleCoupons[couponIndex].updatedAt = new Date().toISOString();
            affectedCoupons.push(sampleCoupons[couponIndex]);
            successCount++;
          }
        }
        break;

      case 'delete':
        for (const id of couponIds) {
          const couponIndex = sampleCoupons.findIndex(c => c.id === id);
          if (couponIndex !== -1) {
            const coupon = sampleCoupons[couponIndex];
            if (coupon.usedCount === 0) {
              sampleCoupons.splice(couponIndex, 1);
              affectedCoupons.push(coupon);
              successCount++;
            }
          }
        }
        break;

      case 'extend_expiry':
        if (!data.days) {
          return NextResponse.json(
            { error: 'تعداد روزهای تمدید مشخص نشده' },
            { status: 400 }
          );
        }
        for (const id of couponIds) {
          const couponIndex = sampleCoupons.findIndex(c => c.id === id);
          if (couponIndex !== -1) {
            const coupon = sampleCoupons[couponIndex];
            const currentExpiry = coupon.validTo ? new Date(coupon.validTo) : new Date();
            const newExpiry = new Date(currentExpiry.getTime() + (data.days * 24 * 60 * 60 * 1000));
            
            sampleCoupons[couponIndex].validTo = newExpiry.toISOString();
            sampleCoupons[couponIndex].updatedAt = new Date().toISOString();
            affectedCoupons.push(sampleCoupons[couponIndex]);
            successCount++;
          }
        }
        break;

      default:
        return NextResponse.json(
          { error: 'عملیات نامعتبر' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      message: `${successCount} کوپن با موفقیت ${getActionMessage(action)} شد`,
      affectedCount: successCount,
      affectedCoupons
    });

  } catch (error) {
    console.error('خطا در عملیات گروهی کوپن‌ها:', error);
    return NextResponse.json(
      { error: 'خطا در عملیات گروهی کوپن‌ها' },
      { status: 500 }
    );
  }
}

function getActionMessage(action: string): string {
  const messages = {
    'activate': 'فعال',
    'deactivate': 'غیرفعال',
    'delete': 'حذف',
    'extend_expiry': 'تمدید'
  };
  return messages[action as keyof typeof messages] || 'پردازش';
}
