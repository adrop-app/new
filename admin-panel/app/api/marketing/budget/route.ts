import { NextRequest, NextResponse } from 'next/server';

// Sample budget data
const sampleBudgets = [
  {
    id: '1',
    name: 'بودجه کمپین تابستانه',
    category: 'campaigns',
    totalBudget: 50000000,
    spent: 32500000,
    remaining: 17500000,
    period: 'monthly',
    startDate: '2024-07-01',
    endDate: '2024-08-31',
    status: 'active',
    allocations: [
      { channel: 'digital_ads', allocated: 25000000, spent: 18000000 },
      { channel: 'social_media', allocated: 15000000, spent: 9500000 },
      { channel: 'email_marketing', allocated: 10000000, spent: 5000000 }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'بودجه معرفی دوستان',
    category: 'referrals',
    totalBudget: 20000000,
    spent: 8900000,
    remaining: 11100000,
    period: 'quarterly',
    startDate: '2024-07-01',
    endDate: '2024-09-30',
    status: 'active',
    allocations: [
      { channel: 'referral_rewards', allocated: 15000000, spent: 7500000 },
      { channel: 'promotion', allocated: 5000000, spent: 1400000 }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'بودجه سالانه مارکتینگ',
    category: 'annual',
    totalBudget: 500000000,
    spent: 156000000,
    remaining: 344000000,
    period: 'yearly',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'active',
    allocations: [
      { channel: 'digital_advertising', allocated: 200000000, spent: 85000000 },
      { channel: 'content_marketing', allocated: 100000000, spent: 32000000 },
      { channel: 'events', allocated: 80000000, spent: 15000000 },
      { channel: 'influencer', allocated: 70000000, spent: 18000000 },
      { channel: 'traditional_ads', allocated: 50000000, spent: 6000000 }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const sampleBudgetSummary = {
  totalBudget: 570000000,
  totalSpent: 197400000,
  totalRemaining: 372600000,
  utilizationRate: 34.6,
  topSpendingCategories: [
    { category: 'digital_advertising', spent: 103000000, percentage: 52.2 },
    { category: 'content_marketing', spent: 32000000, percentage: 16.2 },
    { category: 'influencer', spent: 18000000, percentage: 9.1 }
  ]
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'summary') {
      return NextResponse.json(sampleBudgetSummary);
    }

    return NextResponse.json(sampleBudgets);
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در دریافت اطلاعات بودجه' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newBudget = {
      id: Date.now().toString(),
      ...body,
      spent: 0,
      remaining: body.totalBudget,
      status: 'active',
      allocations: body.allocations || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json(newBudget, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در ایجاد بودجه' },
      { status: 500 }
    );
  }
}
