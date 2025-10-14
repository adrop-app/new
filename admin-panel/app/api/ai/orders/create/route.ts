import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const customer = body?.customer || { name: 'مهمان', phone: '' }
    const items = Array.isArray(body?.items) ? body.items : []
    const notes = body?.notes || null
    const type = body?.type || 'dine-in'
    if (!items.length) return NextResponse.json({ success: false, message: 'اقلام سفارش خالی است' }, { status: 400 })

    const ids = items.map((i: any) => i.id).filter(Boolean)
    const dbItems = await prisma.menuItem.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, price: true } })
    const map = new Map(dbItems.map(i => [i.id, i]))

    const createItems: any[] = []
    let totalAmount = 0
    for (const it of items) {
      const mi = map.get(it.id)
      if (!mi) continue
      const qty = Math.max(1, parseInt(it.quantity || 1, 10))
      const price = mi.price
      totalAmount += price * qty
      createItems.push({ menuItemId: mi.id, quantity: qty, price })
    }
    if (!createItems.length) return NextResponse.json({ success: false, message: 'هیچ آیتم معتبری یافت نشد' }, { status: 400 })

    const created = await prisma.order.create({
      data: {
        orderNumber: body.orderNumber || `ORD-${Date.now()}`,
        customerName: customer.name || 'مشتری ناشناس',
        customerPhone: customer.phone || '',
        customerId: customer.id || null,
        customerAddress: customer.address || null,
        status: 'PENDING',
        type: type === 'dine-in' ? 'DINE_IN' : type === 'takeaway' ? 'TAKEAWAY' : type === 'delivery' ? 'DELIVERY' : 'DINE_IN',
        totalAmount,
        paymentMethod: null,
        notes,
        tableNumber: body.tableNumber || null,
        items: { create: createItems }
      } as any,
      select: {
        id: true, orderNumber: true, status: true, totalAmount: true, createdAt: true,
        items: { select: { id: true, quantity: true, price: true, menuItem: { select: { id: true, name: true } } } }
      }
    })

    return NextResponse.json({ success: true, message: 'سفارش ثبت شد', order: created })
  } catch (e: any) {
    return NextResponse.json({ success: false, message: 'خطا در ثبت سفارش', error: e?.message }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
