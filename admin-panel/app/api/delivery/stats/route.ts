import { NextRequest, NextResponse } from 'next/server';

// Mock stats data for deliveries
const mockStats = {
  totalDeliveries: 10,
  pendingDeliveries: 2,
  assignedDeliveries: 2,
  pickedUpDeliveries: 2,
  deliveredDeliveries: 3,
  failedDeliveries: 1,
  avgDeliveryTime: 28,
  onTimeDeliveries: 8,
  lateDeliveries: 2,
  onTimeRate: 80,
  lateRate: 20
};

// GET /api/delivery/stats - دریافت آمار تحویلات
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'TODAY';

    console.log('دریافت آمار تحویلات برای دوره:', period);

    // تعیین بازه زمانی
    let startDate: Date;
    let endDate = new Date();

    switch (period) {
      case 'TODAY':
        startDate = new Date(new Date().setHours(0, 0, 0, 0));
        break;
      case 'WEEK':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'MONTH':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'YEAR':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(new Date().setHours(0, 0, 0, 0));
    }

    // Instead of Prisma, return mock stats
    return NextResponse.json({
      success: true,
      data: mockStats
    });

  } catch (error) {
    console.error('خطا در دریافت آمار تحویلات:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در دریافت آمار تحویلات',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}
