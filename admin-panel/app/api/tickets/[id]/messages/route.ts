import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const p: any = prisma

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
  const messages = await p.ticketMessage.findMany({ where: { ticketId: params.id }, orderBy: { createdAt: 'asc' } })
    return NextResponse.json({ success: true, data: messages })
  } catch (e) {
    console.error('messages GET error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const { senderType, body: text, attachments, isAI } = body || {}
    if (!senderType || !text) return NextResponse.json({ success: false, error: 'bad_request' }, { status: 400 })

    const created = await p.$transaction(async (tx: any) => {
      const msg = await tx.ticketMessage.create({
        data: { ticketId: params.id, senderType, body: text, attachments: attachments ?? undefined, isAI: !!isAI },
      })
      await tx.ticket.update({ where: { id: params.id }, data: { lastActivityAt: new Date() } })
      return msg
    })

    return NextResponse.json({ success: true, data: created })
  } catch (e) {
    console.error('messages POST error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}
