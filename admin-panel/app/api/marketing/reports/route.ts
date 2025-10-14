import { NextRequest, NextResponse } from 'next/server';

// Sample reports data
const sampleReports = [
  {
    id: '1',
    name: 'گزارش عملکرد کمپین‌ها',
    type: 'campaign_performance',
    period: 'last_month',
    status: 'completed',
    generatedAt: '2024-08-01T09:00:00Z',
    metrics: {
      totalCampaigns: 5,
      activeCampaigns: 3,
      totalBudget: 75000000,
      totalSpent: 48500000,
      totalRevenue: 156000000,
      roi: 221.6,
      averageCTR: 3.2,
      averageConversionRate: 8.5
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'تحلیل مشتریان',
    type: 'customer_analysis',
    period: 'quarterly',
    status: 'in_progress',
    generatedAt: null,
    metrics: {
      totalCustomers: 12450,
      newCustomers: 1890,
      activeCustomers: 8900,
      churnRate: 12.5,
      lifetimeValue: 2850000,
      acquisitionCost: 145000,
      retentionRate: 87.5
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'گزارش کانال‌های مارکتینگ',
    type: 'channel_performance',
    period: 'weekly',
    status: 'scheduled',
    generatedAt: null,
    metrics: {
      email: {
        sent: 25000,
        opened: 15500,
        clicked: 3100,
        converted: 465
      },
      social: {
        impressions: 125000,
        engagements: 8900,
        clicks: 2300,
        converted: 180
      },
      search: {
        impressions: 89000,
        clicks: 4500,
        cost: 8900000,
        converted: 380
      }
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const sampleDashboardData = {
  overview: {
    totalRevenue: 89500000,
    totalCampaigns: 8,
    activeCampaigns: 5,
    totalCustomers: 12450
  },
  performance: {
    revenueGrowth: 15.8,
    campaignEfficiency: 82.3,
    customerAcquisition: 1890,
    roi: 245.6
  },
  topCampaigns: [
    { name: 'کمپین تابستانه', revenue: 42000000, roi: 280 },
    { name: 'معرفی دوستان', revenue: 18500000, roi: 185 },
    { name: 'ایمیل مارکتینگ', revenue: 12800000, roi: 220 }
  ],
  channelPerformance: [
    { channel: 'ایمیل', revenue: 25000000, cost: 8500000, roi: 194 },
    { channel: 'شبکه‌های اجتماعی', revenue: 18000000, cost: 12000000, roi: 150 },
    { channel: 'جستجو', revenue: 32000000, cost: 15000000, roi: 213 }
  ]
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'dashboard') {
      return NextResponse.json(sampleDashboardData);
    }

    return NextResponse.json(sampleReports);
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در دریافت گزارش‌ها' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newReport = {
      id: Date.now().toString(),
      ...body,
      status: 'scheduled',
      generatedAt: null,
      metrics: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json(newReport, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در ایجاد گزارش' },
      { status: 500 }
    );
  }
}
