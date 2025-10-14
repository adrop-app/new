import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const p: any = prisma

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
  const ticket = await p.ticket.findUnique({ where: { id: params.id } })
    if (!ticket) return NextResponse.json({ success: false, error: 'not_found' }, { status: 404 })
    return NextResponse.json({ success: true, data: ticket })
  } catch (e) {
    console.error('ticket GET error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const { status, priority, assigneeId, subject, categoryId } = body || {}
  const updated = await p.ticket.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(priority && { priority }),
        ...(assigneeId !== undefined && { assigneeId }),
        ...(subject && { subject }),
        ...(categoryId !== undefined && { categoryId }),
        lastActivityAt: new Date(),
      },
    })
    return NextResponse.json({ success: true, data: updated })
  } catch (e) {
    console.error('ticket PUT error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}
