import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface RouteParams { params: { id: string } }

// GET - دریافت یک سطح وفاداری
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const tier = await prisma.loyaltyTier.findUnique({
      where: { id: params.id },
      include: { _count: { select: { members: true } } }
    })
    if (!tier) return NextResponse.json({ success: false, error: 'سطح یافت نشد' }, { status: 404 })
    return NextResponse.json({ success: true, data: tier })
  } catch (error) {
    console.error('Error fetching loyalty tier:', error)
    return NextResponse.json({ success: false, error: 'خطا در دریافت سطح' }, { status: 500 })
  }
}

// PUT - ویرایش سطح وفاداری
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json()

    // اطمینان از یکتا بودن نام در صورت تغییر
    if (body.name) {
      const exists = await prisma.loyaltyTier.findFirst({
        where: { name: body.name, NOT: { id: params.id } },
        select: { id: true }
      })
      if (exists) {
        return NextResponse.json({ success: false, error: 'نام این سطح قبلاً ثبت شده است' }, { status: 400 })
      }
    }

    // بررسی عدم تداخل بازه امتیاز در صورت ارائه min/max
    const hasMin = body.minPoints !== undefined && body.minPoints !== null
    const hasMax = body.maxPoints !== undefined
    if (hasMin || hasMax) {
      // ابتدا سطح فعلی را بگیریم تا مقادیر کامل داشته باشیم
      const current = await prisma.loyaltyTier.findUnique({ where: { id: params.id } })
      if (!current) return NextResponse.json({ success: false, error: 'سطح یافت نشد' }, { status: 404 })
      const minPoints = hasMin ? Number(body.minPoints) : current.minPoints
      const maxPoints = hasMax ? (body.maxPoints == null ? null : Number(body.maxPoints)) : current.maxPoints

      if (maxPoints != null && minPoints != null && maxPoints < minPoints) {
        return NextResponse.json({ success: false, error: 'حداکثر امتیاز نباید کمتر از حداقل باشد' }, { status: 400 })
      }

      if (maxPoints !== null) {
        const overlapping = await prisma.loyaltyTier.findFirst({
          where: {
            id: { not: params.id },
            OR: [
              { AND: [{ minPoints: { lte: minPoints } }, { maxPoints: { gte: minPoints } }] },
              { AND: [{ minPoints: { lte: maxPoints } }, { maxPoints: { gte: maxPoints } }] }
            ]
          },
          select: { id: true }
        })
        if (overlapping) {
          return NextResponse.json({ success: false, error: 'بازه امتیازات با سطح دیگری تداخل دارد' }, { status: 400 })
        }
      }
    }

    const updated = await prisma.loyaltyTier.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.nameEn !== undefined && { nameEn: body.nameEn }),
        ...(body.nameAr !== undefined && { nameAr: body.nameAr }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.minPoints !== undefined && { minPoints: Number(body.minPoints) }),
        ...(body.maxPoints !== undefined && { maxPoints: body.maxPoints == null ? null : Number(body.maxPoints) }),
        ...(body.benefits !== undefined && { benefits: JSON.stringify(Array.isArray(body.benefits) ? body.benefits : []) }),
        ...(body.discountPercent !== undefined && { discountPercent: Number(body.discountPercent) }),
        ...(body.priority !== undefined && { priority: Number(body.priority) }),
        ...(typeof body.isActive === 'boolean' && { isActive: !!body.isActive })
      }
    })

    return NextResponse.json({ success: true, data: updated, message: 'سطح وفاداری ویرایش شد' })
  } catch (error) {
    console.error('Error updating loyalty tier:', error)
    return NextResponse.json({ success: false, error: 'خطا در ویرایش سطح وفاداری' }, { status: 500 })
  }
}

// DELETE - حذف سطح وفاداری
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const existing = await prisma.loyaltyTier.findUnique({
      where: { id: params.id },
      include: { _count: { select: { members: true } } }
    })
    if (!existing) return NextResponse.json({ success: false, error: 'سطح یافت نشد' }, { status: 404 })
    if (existing._count.members > 0) {
      return NextResponse.json({ success: false, error: 'این سطح عضو دارد و قابل حذف نیست' }, { status: 400 })
    }
    await prisma.loyaltyTier.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true, message: 'سطح وفاداری حذف شد' })
  } catch (error) {
    console.error('Error deleting loyalty tier:', error)
    return NextResponse.json({ success: false, error: 'خطا در حذف سطح' }, { status: 500 })
  }
}

// PATCH - تغییر وضعیت یا به‌روزرسانی جزئی
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json()
    const updated = await prisma.loyaltyTier.update({
      where: { id: params.id },
      data: {
        ...(typeof body.isActive === 'boolean' && { isActive: !!body.isActive }),
        ...(body.priority !== undefined && { priority: Number(body.priority) })
      }
    })
    return NextResponse.json({ success: true, data: updated, message: 'به‌روزرسانی انجام شد' })
  } catch (error) {
    console.error('Error patching loyalty tier:', error)
    return NextResponse.json({ success: false, error: 'خطا در به‌روزرسانی سطح' }, { status: 500 })
  }
}
