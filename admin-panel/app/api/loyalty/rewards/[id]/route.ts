import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/rewards/[id] - دریافت یک جایزه
export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const reward = await prisma.loyaltyReward.findUnique({ where: { id: params.id } });
    if (!reward) {
      return NextResponse.json({ success: false, error: 'جایزه یافت نشد' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: reward });
  } catch (error) {
    console.error('Error fetching reward:', error);
    return NextResponse.json({ success: false, error: 'خطا در دریافت جایزه' }, { status: 500 });
  }
}

// PUT /api/loyalty/rewards/[id] - بروزرسانی جایزه
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();

    const {
      name,
      title,
      description,
      type,
      value,
      pointsCost,
      availableQuantity,
      maxQuantity,
      validFrom,
      validTo,
      validUntil,
      conditions,
      termsConditions,
      minTierRequired,
      maxUsagePerMember,
      image,
      priority,
      isActive,
    } = body;

    const data: any = {};
    if (title || name) data.title = title || name;
    if (description !== undefined) data.description = description;
    if (type !== undefined) data.type = type;
    if (value !== undefined) data.value = value ? parseFloat(value) : 0;
    if (pointsCost !== undefined) data.pointsCost = typeof pointsCost === 'string' ? parseInt(pointsCost) : pointsCost;
    if (maxQuantity !== undefined || availableQuantity !== undefined) {
      const mq = maxQuantity ?? availableQuantity;
      data.maxQuantity = mq ? parseInt(mq) : null;
    }
    if (validFrom !== undefined) data.validFrom = validFrom ? new Date(validFrom) : null;
    if (validUntil !== undefined || validTo !== undefined) {
      const vu = validUntil ?? validTo;
      data.validUntil = vu ? new Date(vu) : null;
    }
    if (termsConditions !== undefined || conditions !== undefined) {
      const tc = termsConditions !== undefined ? termsConditions : conditions;
      data.termsConditions = tc == null
        ? null
        : (typeof tc === 'object' ? JSON.stringify(tc) : String(tc));
    }
    if (minTierRequired !== undefined) data.minTierRequired = minTierRequired;
    if (maxUsagePerMember !== undefined) data.maxUsagePerMember = maxUsagePerMember ? parseInt(maxUsagePerMember) : null;
    if (image !== undefined) data.image = image || null;
    if (priority !== undefined) data.priority = typeof priority === 'number' ? priority : (priority ? parseInt(priority) : 0);
    if (isActive !== undefined) data.isActive = !!isActive;

    const updated = await prisma.loyaltyReward.update({ where: { id: params.id }, data });
    return NextResponse.json({ success: true, data: updated, message: 'جایزه بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating reward:', error);
    return NextResponse.json({ success: false, error: 'خطا در بروزرسانی جایزه' }, { status: 500 });
  }
}

// DELETE /api/loyalty/rewards/[id] - حذف جایزه
export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.loyaltyReward.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: 'جایزه حذف شد' });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ success: false, error: 'جایزه یافت نشد' }, { status: 404 });
    }
    console.error('Error deleting reward:', error);
    return NextResponse.json({ success: false, error: 'خطا در حذف جایزه' }, { status: 500 });
  }
}
