import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type TicketStatus = 'OPEN' | 'PENDING' | 'ANSWERED' | 'CLOSED'
type TicketPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
type TicketChannel = 'PLATFORM' | 'CUSTOMER'
const p: any = prisma

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
  const channel = searchParams.get('channel') as TicketChannel | null
  const status = searchParams.get('status') as TicketStatus | null
  const priority = searchParams.get('priority') as TicketPriority | null
    const tenantId = searchParams.get('tenantId') || ''
    const q = searchParams.get('q')?.trim()

    const where: any = { tenantId }
  if (channel) where.channel = channel
  if (status) where.status = status
  if (priority) where.priority = priority
    if (q) where.subject = { contains: q }

  const tickets = await p.ticket.findMany({
      where,
      orderBy: { lastActivityAt: 'desc' },
      take: 100,
    })

    return NextResponse.json({ success: true, data: tickets })
  } catch (e) {
    console.error('tickets GET error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { tenantId, channel, subject, priority = 'NORMAL', categoryId } = body || {}
    if (!tenantId || !channel || !subject) return NextResponse.json({ success: false, error: 'bad_request' }, { status: 400 })

  const created = await p.ticket.create({
      data: {
        tenantId,
        channel,
        subject,
        priority,
        categoryId: categoryId || null,
      },
    })

    return NextResponse.json({ success: true, data: created })
  } catch (e) {
    console.error('tickets POST error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}
