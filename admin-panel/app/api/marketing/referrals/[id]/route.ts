import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function mapReferral(r: any) {
  return {
    id: r.id,
    code: r.codePattern ?? '',
    referrerReward: r.referrerReward ?? 0,
    refereeReward: r.refereeReward ?? 0,
    description: r.description ?? '',
    active: r.active ?? true,
    usageCount: r.totalReferrals ?? 0,
    totalReward: r.totalRewards ?? 0,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const item = await prisma.marketingReferral.findUnique({ where: { id: params.id } });
    if (!item) return NextResponse.json({ error: 'یافت نشد' }, { status: 404 });
    return NextResponse.json(mapReferral(item));
  } catch (error) {
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { code, referrerReward, refereeReward, description, active, rewardType, validFrom, validTo, maxReferrals, minOrderAmount, name } = body || {};

    const exists = await prisma.marketingReferral.findUnique({ where: { id: params.id } });
    if (!exists) return NextResponse.json({ error: 'یافت نشد' }, { status: 404 });

    const updated = await prisma.marketingReferral.update({
      where: { id: params.id },
      data: {
        name: name ?? exists.name,
        description: description ?? exists.description,
        referrerReward: referrerReward != null ? Number(referrerReward) : exists.referrerReward,
        refereeReward: refereeReward != null ? Number(refereeReward) : exists.refereeReward,
        rewardType: rewardType ?? exists.rewardType,
        codePattern: code ?? exists.codePattern,
        validFrom: validFrom ? new Date(validFrom) : exists.validFrom,
        validTo: validTo ? new Date(validTo) : exists.validTo,
        maxReferrals: maxReferrals != null ? Number(maxReferrals) : exists.maxReferrals,
        minOrderAmount: minOrderAmount != null ? Number(minOrderAmount) : exists.minOrderAmount,
        active: active != null ? !!active : exists.active,
      },
    });

    return NextResponse.json(mapReferral(updated));
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ویرایش' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const exists = await prisma.marketingReferral.findUnique({ where: { id: params.id } });
    if (!exists) return NextResponse.json({ error: 'یافت نشد' }, { status: 404 });
    await prisma.marketingReferral.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در حذف' }, { status: 500 });
  }
}
