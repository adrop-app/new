import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { logAI } from '@/lib/ai/logger'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const ctx = await getAiContext(req)
    await logAI('AI_FEEDBACK', { userId: ctx.userId, details: { tenantId: ctx.tenantId, channel: ctx.channel, rating: body?.rating, comment: body?.comment } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'AI_FEEDBACK_FAILED' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
