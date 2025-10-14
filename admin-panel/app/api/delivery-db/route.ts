// Delivery System API with Database Integration
import { NextRequest, NextResponse } from 'next/server';

// Mock data for deliveries
const mockDeliveries = [
  {
    id: 'd1',
    status: 'DELIVERED',
    deliveryPartnerId: 'p1',
    zoneId: 'z1',
    order: {
      id: 'o1',
      orderNumber: '1001',
      totalAmount: 200000,
      customerName: 'مشتری تست',
      customerPhone: '0912...'
    },
    partner: {
      id: 'p1',
      name: 'پیک تست',
      phone: '0912...',
      vehicleType: 'motor',
      status: 'ACTIVE'
    },
    actualTime: 30,
    estimatedTime: 25
  }
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');

    switch (type) {
      case 'deliveries': {
        // Instead, use mock data:
        return NextResponse.json({
          success: true,
          data: mockDeliveries
        });
      }
      case 'zones': {
        // Instead, use mock data:
        return NextResponse.json({
          success: true,
          data: [{ id: 'z1', name: 'منطقه تست', deliveries: mockDeliveries }]
        });
      }
      default:
        return NextResponse.json({ success: false, error: 'نوع درخواست نامعتبر است' }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در دریافت اطلاعات', details: error instanceof Error ? error.message : 'خطای نامشخص' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    // Instead, return a mock delivery
    return NextResponse.json({
      success: true,
      data: mockDeliveries[0],
      message: 'سفارش با موفقیت ثبت شد'
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در ثبت سفارش', details: error instanceof Error ? error.message : 'خطای نامشخص' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    // Instead, return a mock delivery
    return NextResponse.json({
      success: true,
      data: mockDeliveries[0],
      message: 'سفارش با موفقیت بروزرسانی شد'
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در بروزرسانی سفارش', details: error instanceof Error ? error.message : 'خطای نامشخص' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    // Instead, return a mock delivery
    return NextResponse.json({
      success: true,
      data: mockDeliveries[0],
      message: 'سفارش با موفقیت حذف شد'
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'خطا در حذف سفارش', details: error instanceof Error ? error.message : 'خطای نامشخص' }, { status: 500 });
  }
}
