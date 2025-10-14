import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const OLLAMA_URL = process.env.AI_BASE_URL || 'http://localhost:11434'
const MODEL = process.env.AI_MODEL || 'tinyllama'

const p: any = prisma

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { ticketId, maxHistory = 10 } = body || {}
    if (!ticketId) return NextResponse.json({ success: false, error: 'bad_request' }, { status: 400 })

    const [ticket, messages] = await Promise.all([
      p.ticket.findUnique({ where: { id: ticketId } }),
      p.ticketMessage.findMany({ where: { ticketId }, orderBy: { createdAt: 'desc' }, take: maxHistory }),
    ])
    if (!ticket) return NextResponse.json({ success: false, error: 'not_found' }, { status: 404 })

    const history = messages.reverse().map(m => `${m.senderType.toLowerCase()}: ${m.body}`)
    const system = 'تو یک پشتیبان مودب و حرفه‌ای هستی. پاسخ کوتاه، دقیق و به زبان کاربر بده.'
    const prompt = [system, `subject: ${ticket.subject}`, ...history, 'assistant:'].join('\n')

    const r = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt, stream: false }),
    })
    if (!r.ok) {
      const text = await r.text()
      return NextResponse.json({ success: false, error: 'ai_failed', details: text }, { status: 502 })
    }
    const data = await r.json()
    return NextResponse.json({ success: true, draft: (data.response || '').trim() })
  } catch (e) {
    console.error('suggest-reply error', e)
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 500 })
  }
}
