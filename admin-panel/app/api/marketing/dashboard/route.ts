import { NextRequest, NextResponse } from 'next/server';

// Sample dashboard data - will be replaced with real Prisma data later
const sampleDashboardData = {
  overview: {
    totalCampaigns: 8,
    activeCampaigns: 5,
    totalCoupons: 12,
    activeCoupons: 8,
    totalMessages: 15,
    totalSegments: 6,
    totalReferrals: 3,
    totalBudgets: 4
  },
  performance: {
    totalRevenue: 156000000,
    totalSpent: 48500000,
    roi: 221.6,
    conversionRate: 8.5,
    clickThroughRate: 3.2
  },
  recentCampaigns: [
    {
      id: '1',
      name: 'کمپین تابستانه',
      status: 'active',
      metrics: { revenue: 42000000, conversions: 340 },
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      name: 'بازگشت به مدرسه',
      status: 'scheduled',
      metrics: { revenue: 0, conversions: 0 },
      createdAt: new Date().toISOString()
    }
  ],
  budgetStats: {
    totalBudgetAllocated: 570000000,
    totalBudgetSpent: 197400000,
    budgetUtilization: 34.6
  },
  topPerformingChannels: [
    { channel: 'ایمیل', revenue: 25000000, roi: 194 },
    { channel: 'شبکه‌های اجتماعی', revenue: 18000000, roi: 150 },
    { channel: 'جستجو', revenue: 32000000, roi: 213 }
  ]
};

export async function GET() {
  try {
    // Return comprehensive dashboard data for the marketing page
    return NextResponse.json({
      campaignStats: {
        total: sampleDashboardData.overview.totalCampaigns,
        active: sampleDashboardData.overview.activeCampaigns,
        successRate: 85.5,
        totalReach: 45600
      },
      couponStats: {
        total: sampleDashboardData.overview.totalCoupons,
        active: sampleDashboardData.overview.activeCoupons,
        used: 145,
        revenueGenerated: 35000000
      },
      messageStats: {
        total: sampleDashboardData.overview.totalMessages,
        sent: 12,
        deliveryRate: 98.2,
        openRate: 42.8
      },
      recentCampaigns: sampleDashboardData.recentCampaigns.map(campaign => ({
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        reach: Math.floor(Math.random() * 10000) + 1000,
        conversion: Math.floor(Math.random() * 15) + 5,
        startDate: campaign.createdAt
      })),
      performance: sampleDashboardData.performance,
      budgetStats: sampleDashboardData.budgetStats,
      topPerformingChannels: sampleDashboardData.topPerformingChannels
    });
  } catch (error) {
    console.error('خطا در دریافت داده‌های داشبورد:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت داده‌های داشبورد' },
      { status: 500 }
    );
  }
}
