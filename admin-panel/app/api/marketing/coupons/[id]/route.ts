import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams { params: { id: string } }

const toDateOrNull = (v: any) => {
  if (!v || (typeof v === 'string' && v.trim() === '')) return null;
  return new Date(v);
};

// GET: دریافت کوپن مشخص
export async function GET(
  _request: NextRequest,
  { params }: RouteParams
) {
  try {
    const coupon = await prisma.marketingCoupon.findUnique({ where: { id: params.id } });
    if (!coupon) return NextResponse.json({ success: false, error: 'کوپن پیدا نشد' }, { status: 404 });
    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    console.error('خطا در دریافت کوپن:', error);
    return NextResponse.json({ success: false, error: 'خطا در دریافت کوپن' }, { status: 500 });
  }
}

// PUT: ویرایش کوپن
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const body = await request.json();
    const validFrom = body.validFrom ?? body.validDates?.[0] ?? null;
    const validTo = body.validTo ?? body.validDates?.[1] ?? null;

    // If code provided, ensure no other coupon has the same code
    if (body.code && String(body.code).trim() !== '') {
      const newCode = String(body.code).trim().toUpperCase();
      const existingWithCode = await prisma.marketingCoupon.findFirst({
        where: { code: newCode, NOT: { id: params.id } },
        select: { id: true }
      });
      if (existingWithCode) {
        return NextResponse.json({ success: false, error: 'کد کوپن قبلاً استفاده شده است' }, { status: 400 });
      }
    }

    // Build update data only with provided fields
    const updateData: any = {};
    if (body.code != null && body.code !== '') updateData.code = String(body.code).trim().toUpperCase();
    if (body.name != null) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.type != null) updateData.type = body.type;
    if (body.value != null && body.value !== '') updateData.value = Number(body.value);
    if (body.minOrder !== undefined) updateData.minOrder = body.minOrder !== '' && body.minOrder != null ? Number(body.minOrder) : null;
    if (body.maxDiscount !== undefined) updateData.maxDiscount = body.maxDiscount !== '' && body.maxDiscount != null ? Number(body.maxDiscount) : null;
    if (body.usageLimit !== undefined) updateData.usageLimit = body.usageLimit !== '' && body.usageLimit != null ? Number(body.usageLimit) : null;
    if (body.userUsageLimit != null && body.userUsageLimit !== '') updateData.userUsageLimit = Number(body.userUsageLimit);
    updateData.validFrom = toDateOrNull(validFrom);
    updateData.validTo = toDateOrNull(validTo);
    if (typeof body.active === 'boolean') updateData.active = !!body.active;
    if (body.categories !== undefined) updateData.categories = Array.isArray(body.categories) ? JSON.stringify(body.categories) : body.categories;
    if (body.products !== undefined) updateData.products = Array.isArray(body.products) ? JSON.stringify(body.products) : body.products;
    if (body.excludeProducts !== undefined) updateData.excludeProducts = Array.isArray(body.excludeProducts) ? JSON.stringify(body.excludeProducts) : body.excludeProducts;

    const updated = await prisma.marketingCoupon.update({
      where: { id: params.id },
      data: updateData
    });

    return NextResponse.json({ success: true, message: 'کوپن با موفقیت ویرایش شد', data: updated });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ success: false, error: 'کد کوپن قبلاً استفاده شده است' }, { status: 400 });
    }
    console.error('خطا در ویرایش کوپن:', error);
    return NextResponse.json({ success: false, error: 'خطا در ویرایش کوپن' }, { status: 500 });
  }
}

// DELETE: حذف کوپن
export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams
) {
  try {
    const existing = await prisma.marketingCoupon.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ success: false, error: 'کوپن پیدا نشد' }, { status: 404 });
    if (existing.usedCount > 0) {
      return NextResponse.json({ success: false, error: 'نمی‌توان کوپن استفاده شده را حذف کرد', suggestion: 'می‌توانید آن را غیرفعال کنید' }, { status: 400 });
    }
    await prisma.marketingCoupon.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: 'کوپن با موفقیت حذف شد' });
  } catch (error) {
    console.error('خطا در حذف کوپن:', error);
    return NextResponse.json({ success: false, error: 'خطا در حذف کوپن' }, { status: 500 });
  }
}

// PATCH: فعال/غیرفعال کردن کوپن
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const body = await request.json();
    const updated = await prisma.marketingCoupon.update({
      where: { id: params.id },
      data: { active: !!body.active }
    });
    return NextResponse.json({ success: true, message: `کوپن با موفقیت ${body.active ? 'فعال' : 'غیرفعال'} شد`, data: updated });
  } catch (error) {
    console.error('خطا در تغییر وضعیت کوپن:', error);
    return NextResponse.json({ success: false, error: 'خطا در تغییر وضعیت کوپن' }, { status: 500 });
  }
}
