import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { createTask } from '@/lib/ai/tasks'

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAiContext(req)
    const body = await req.json().catch(() => ({}))
    const { type, payload, assignee } = body || {}
    if (!type) return NextResponse.json({ success: false, error: 'TYPE_REQUIRED' }, { status: 400 })
    const task = await createTask(ctx.tenantId, type, payload || {}, assignee)
    return NextResponse.json({ success: true, data: task })
  } catch (e) {
    return NextResponse.json({ success: false, error: 'TASK_CREATE_FAILED' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
