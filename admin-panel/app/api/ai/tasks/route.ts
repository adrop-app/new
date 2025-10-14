import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { createTask, listTasks, updateTask } from '@/lib/ai/tasks'

export async function GET(req: NextRequest) {
  try {
    const ctx = await getAiContext(req)
    const url = new URL(req.url)
    const status = url.searchParams.get('status') as any
    const tasks = await listTasks(ctx.tenantId, status)
    return NextResponse.json({ success: true, data: tasks })
  } catch (e) {
    return NextResponse.json({ success: false, error: 'TASKS_LIST_FAILED' }, { status: 500 })
  }
}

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

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { id, status, assignee, payload } = body || {}
    if (!id) return NextResponse.json({ success: false, error: 'ID_REQUIRED' }, { status: 400 })
    const task = await updateTask(id, { status, assignee, payload })
    return NextResponse.json({ success: !!task, data: task })
  } catch (e) {
    return NextResponse.json({ success: false, error: 'TASK_UPDATE_FAILED' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
