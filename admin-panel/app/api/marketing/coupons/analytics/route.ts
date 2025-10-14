import { NextRequest, NextResponse } from 'next/server';

// Sample analytics data for coupons
const generateCouponAnalytics = () => {
  const now = new Date();
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  return {
    overview: {
      totalCoupons: 8,
      activeCoupons: 6,
      expiredCoupons: 1,
      inactiveCoupons: 1,
      totalUsage: 1289,
      totalDiscount: 45650000, // تومان
      averageDiscountPerUse: 35400,
      conversionRate: 78.5 // درصد
    },
    usageByType: [
      { type: 'PERCENTAGE', name: 'درصدی', count: 4, usage: 798, discount: 28500000 },
      { type: 'FIXED_AMOUNT', name: 'مبلغ ثابت', discount: 15650000, count: 3, usage: 445 },
      { type: 'FREE_SHIPPING', name: 'ارسال رایگان', count: 1, usage: 46, discount: 1500000 }
    ],
    topPerformingCoupons: [
      {
        id: '1',
        code: 'SUMMER2024',
        name: 'تخفیف تابستانه',
        usage: 342,
        revenue: 18500000,
        conversionRate: 85.2,
        averageOrderValue: 54070
      },
      {
        id: '3',
        code: 'FREESHIP',
        name: 'ارسال رایگان',
        usage: 234,
        revenue: 12300000,
        conversionRate: 92.1,
        averageOrderValue: 52564
      },
      {
        id: '2',
        code: 'WELCOME50',
        name: 'خوش‌آمدگویی',
        usage: 156,
        revenue: 8900000,
        conversionRate: 78.4,
        averageOrderValue: 57051
      },
      {
        id: '5',
        code: 'WEEKEND30',
        name: 'تخفیف آخر هفته',
        usage: 267,
        revenue: 14200000,
        conversionRate: 73.8,
        averageOrderValue: 53184
      }
    ],
    usageTrend: [
      { date: '2024-08-01', usage: 45, discount: 1250000 },
      { date: '2024-08-02', usage: 52, discount: 1420000 },
      { date: '2024-08-03', usage: 38, discount: 980000 },
      { date: '2024-08-04', usage: 61, discount: 1680000 },
      { date: '2024-08-05', usage: 47, discount: 1290000 },
      { date: '2024-08-06', usage: 55, discount: 1510000 },
      { date: '2024-08-07', usage: 59, discount: 1620000 },
      { date: '2024-08-08', usage: 43, discount: 1180000 },
      { date: '2024-08-09', usage: 67, discount: 1840000 },
      { date: '2024-08-10', usage: 72, discount: 1980000 },
      { date: '2024-08-11', usage: 48, discount: 1320000 },
      { date: '2024-08-12', usage: 56, discount: 1540000 },
      { date: '2024-08-13', usage: 64, discount: 1760000 },
      { date: '2024-08-14', usage: 41, discount: 1130000 },
      { date: '2024-08-15', usage: 69, discount: 1890000 },
      { date: '2024-08-16', usage: 58, discount: 1590000 },
      { date: '2024-08-17', usage: 51, discount: 1400000 },
      { date: '2024-08-18', usage: 73, discount: 2010000 },
      { date: '2024-08-19', usage: 46, discount: 1260000 },
      { date: '2024-08-20', usage: 63, discount: 1730000 },
      { date: '2024-08-21', usage: 57, discount: 1570000 },
      { date: '2024-08-22', usage: 44, discount: 1210000 },
      { date: '2024-08-23', usage: 71, discount: 1950000 },
      { date: '2024-08-24', usage: 49, discount: 1350000 },
      { date: '2024-08-25', usage: 65, discount: 1790000 },
      { date: '2024-08-26', usage: 54, discount: 1480000 },
      { date: '2024-08-27', usage: 60, discount: 1650000 },
      { date: '2024-08-28', usage: 42, discount: 1150000 }
    ],
    categoryUsage: [
      { category: 'غذای سریع', usage: 456, discount: 12800000 },
      { category: 'نوشیدنی', usage: 234, discount: 6200000 },
      { category: 'پیتزا', usage: 189, discount: 8900000 },
      { category: 'برگر', usage: 167, discount: 7100000 },
      { category: 'غذای سالم', usage: 145, discount: 5400000 },
      { category: 'دسر', usage: 98, discount: 3250000 }
    ],
    timeOfDayUsage: [
      { hour: 0, usage: 12 }, { hour: 1, usage: 8 }, { hour: 2, usage: 5 },
      { hour: 3, usage: 3 }, { hour: 4, usage: 4 }, { hour: 5, usage: 7 },
      { hour: 6, usage: 15 }, { hour: 7, usage: 28 }, { hour: 8, usage: 45 },
      { hour: 9, usage: 34 }, { hour: 10, usage: 52 }, { hour: 11, usage: 67 },
      { hour: 12, usage: 89 }, { hour: 13, usage: 78 }, { hour: 14, usage: 56 },
      { hour: 15, usage: 48 }, { hour: 16, usage: 62 }, { hour: 17, usage: 74 },
      { hour: 18, usage: 95 }, { hour: 19, usage: 112 }, { hour: 20, usage: 134 },
      { hour: 21, usage: 98 }, { hour: 22, usage: 67 }, { hour: 23, usage: 35 }
    ],
    userSegments: [
      { segment: 'کاربران جدید', usage: 234, discount: 8900000, count: 187 },
      { segment: 'مشتریان وفادار', usage: 445, discount: 15600000, count: 234 },
      { segment: 'کاربران VIP', usage: 89, discount: 12400000, count: 45 },
      { segment: 'مشتریان عادی', usage: 521, discount: 8750000, count: 678 }
    ]
  };
};

// GET: دریافت آمار کوپن‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30d'; // 7d, 30d, 90d, 1y
    const type = searchParams.get('type') || 'all'; // all, PERCENTAGE, FIXED_AMOUNT, FREE_SHIPPING

    const analytics = generateCouponAnalytics();

    // فیلتر بر اساس دوره زمانی
    let filteredData = { ...analytics };
    
    if (period === '7d') {
      filteredData.usageTrend = analytics.usageTrend.slice(-7);
    } else if (period === '30d') {
      filteredData.usageTrend = analytics.usageTrend.slice(-30);
    }

    // فیلتر بر اساس نوع کوپن
    if (type !== 'all') {
      filteredData.usageByType = analytics.usageByType.filter(item => item.type === type);
    }

    return NextResponse.json({
      ...filteredData,
      period,
      type,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('خطا در دریافت آمار کوپن‌ها:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت آمار کوپن‌ها' },
      { status: 500 }
    );
  }
}
