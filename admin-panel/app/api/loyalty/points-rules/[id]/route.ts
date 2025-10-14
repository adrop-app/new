import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper to coerce numeric fields safely
function toInt(val: any, def: number | null = null) {
  if (val === undefined || val === null || val === '') return def;
  const n = parseInt(val as any, 10);
  return Number.isFinite(n) ? n : def;
}

function toFloat(val: any, def: number | null = null) {
  if (val === undefined || val === null || val === '') return def;
  const n = parseFloat(val as any);
  return Number.isFinite(n) ? n : def;
}

// GET /api/loyalty/points-rules/[id]
export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const rule = await prisma.loyaltyPointsRule.findUnique({ where: { id: params.id } });
    if (!rule) {
      return NextResponse.json({ success: false, error: 'قانون یافت نشد' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: rule });
  } catch (error) {
    console.error('Error fetching points rule:', error);
    return NextResponse.json({ success: false, error: 'خطا در دریافت قانون' }, { status: 500 });
  }
}

// PUT /api/loyalty/points-rules/[id]
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      action,
      // support legacy names as well
      pointsEarned,
      pointsPerUnit,
      multiplier,
      maxPointsPerDay,
      maxUsage,
      priority,
      isActive,
      conditions
    } = body;

    const resolvedPoints = toInt(pointsEarned ?? pointsPerUnit ?? undefined, undefined as unknown as number);
    const resolvedMultiplier = toFloat(multiplier ?? maxPointsPerDay ?? undefined, undefined as unknown as number);

    // Build update data object only with provided fields
    const data: any = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (action !== undefined) data.action = action;
    if (resolvedPoints !== undefined) data.pointsEarned = resolvedPoints;
    if (conditions !== undefined) data.conditions = JSON.stringify(conditions || {});
    if (resolvedMultiplier !== undefined) data.multiplier = resolvedMultiplier;
    if (maxUsage !== undefined) data.maxUsage = toInt(maxUsage, null);
    if (priority !== undefined) data.priority = toInt(priority, 0);
    if (isActive !== undefined) data.isActive = !!isActive;

    const updated = await prisma.loyaltyPointsRule.update({
      where: { id: params.id },
      data,
    });

    return NextResponse.json({ success: true, data: updated, message: 'قانون با موفقیت بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating points rule:', error);
    return NextResponse.json({ success: false, error: 'خطا در بروزرسانی قانون' }, { status: 500 });
  }
}

// DELETE /api/loyalty/points-rules/[id]
export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.loyaltyPointsRule.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: 'قانون با موفقیت حذف شد' });
  } catch (error: any) {
    console.error('Error deleting points rule:', error);
    if (error?.code === 'P2025') {
      return NextResponse.json({ success: false, error: 'قانون یافت نشد' }, { status: 404 });
    }
    return NextResponse.json({ success: false, error: 'خطا در حذف قانون' }, { status: 500 });
  }
}
