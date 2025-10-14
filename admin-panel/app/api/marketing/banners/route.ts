import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Sample marketing banners data
    const banners = [
      {
        id: 1,
        title: "تخفیف ویژه بهاری",
        description: "30% تخفیف روی تمام غذاها",
        image: "/api/placeholder/800/300",
        active: true,
        startDate: "2024-03-01",
        endDate: "2024-06-01",
        order: 1
      },
      {
        id: 2,
        title: "منوی جدید",
        description: "غذاهای جدید و خوشمزه را امتحان کنید",
        image: "/api/placeholder/800/300",
        active: true,
        startDate: "2024-01-01",
        endDate: "2024-12-31",
        order: 2
      }
    ];

    return NextResponse.json({
      success: true,
      data: banners
    });
  } catch (error) {
    console.error('Error fetching marketing banners:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch marketing banners' },
      { status: 500 }
    );
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 200 });
}