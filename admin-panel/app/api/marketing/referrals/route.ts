import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Map DB record to UI-friendly shape
function mapReferral(r: any) {
  return {
    id: r.id,
    // UI expects `code`; map from codePattern
    code: r.codePattern ?? '',
    // Keep rewards
    referrerReward: r.referrerReward ?? 0,
    refereeReward: r.refereeReward ?? 0,
    description: r.description ?? '',
    // UI expects `active`
    active: r.active ?? true,
    // UI expects `usageCount` and `totalReward`
    usageCount: r.totalReferrals ?? 0,
    totalReward: r.totalRewards ?? 0,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeParam = searchParams.get('active');
    const where: any = {};
    if (activeParam === 'true') where.active = true;
    if (activeParam === 'false') where.active = false;

    const items = await prisma.marketingReferral.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(items.map(mapReferral));
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در دریافت برنامه‌های ارجاع' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Body comes from UI with fields: code, referrerReward, refereeReward, description, active
    const {
      code,
      referrerReward,
      refereeReward,
      description,
      active = true,
      rewardType,
      validFrom,
      validTo,
      maxReferrals,
      minOrderAmount,
      name,
    } = body || {};

    const created = await prisma.marketingReferral.create({
      data: {
        name: name || `Referral - ${code || 'Program'}`,
        description: description || null,
        referrerReward: Number(referrerReward) || 0,
        refereeReward: Number(refereeReward) || 0,
        rewardType: rewardType || 'POINTS',
        codePattern: code || 'REF{USER_ID}',
        validFrom: validFrom ? new Date(validFrom) : null,
        validTo: validTo ? new Date(validTo) : null,
        maxReferrals: maxReferrals != null ? Number(maxReferrals) : null,
        minOrderAmount: minOrderAmount != null ? Number(minOrderAmount) : null,
        totalReferrals: 0,
        totalRewards: 0,
        active: !!active,
        isTestData: false,
      },
    });

    return NextResponse.json(mapReferral(created), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'خطا در ایجاد برنامه ارجاع' },
      { status: 500 }
    );
  }
}
