import { prisma } from '@/lib/prisma'
import { randomUUID } from 'crypto'

export type TaskStatus = 'open' | 'ack' | 'done' | 'rejected'
export type TaskType = 'service' | 'order_draft'

export type AiTask = {
  id: string
  tenantId: string
  type: TaskType
  status: TaskStatus
  assignee?: string | null
  payload: any
  createdAt: string
  updatedAt: string
}

async function ensureTasksTable() {
  try {
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS ai_tasks (
        id TEXT PRIMARY KEY,
        tenantId TEXT,
        type TEXT,
        status TEXT,
        assignee TEXT,
        payload TEXT,
        createdAt TEXT,
        updatedAt TEXT
      )`
    )
  } catch {}
  try { await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_ai_tasks_tenant ON ai_tasks(tenantId)`) } catch {}
  try { await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_ai_tasks_status ON ai_tasks(status)`) } catch {}
  try { await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_ai_tasks_type ON ai_tasks(type)`) } catch {}
}

function nowIso() { return new Date().toISOString() }

export async function createTask(tenantId: string, type: TaskType, payload: any, assignee?: string | null): Promise<AiTask> {
  await ensureTasksTable()
  const id = randomUUID()
  const createdAt = nowIso()
  const updatedAt = createdAt
  const status: TaskStatus = 'open'
  await prisma.$executeRawUnsafe(
    `INSERT INTO ai_tasks (id, tenantId, type, status, assignee, payload, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id, tenantId, type, status, assignee || null, JSON.stringify(payload || {}), createdAt, updatedAt
  )
  return { id, tenantId, type, status, assignee: assignee || null, payload, createdAt, updatedAt }
}

export async function listTasks(tenantId: string, status?: TaskStatus) {
  await ensureTasksTable()
  const rows: any[] = status
    ? await prisma.$queryRawUnsafe(`SELECT * FROM ai_tasks WHERE tenantId = ? AND status = ? ORDER BY createdAt DESC LIMIT 100`, tenantId, status)
    : await prisma.$queryRawUnsafe(`SELECT * FROM ai_tasks WHERE tenantId = ? ORDER BY createdAt DESC LIMIT 100`, tenantId)
  return rows.map(r => ({
    id: r.id, tenantId: r.tenantId, type: r.type, status: r.status, assignee: r.assignee,
    payload: JSON.parse(r.payload || '{}'), createdAt: r.createdAt, updatedAt: r.updatedAt
  }) as AiTask)
}

export async function updateTask(id: string, patch: Partial<Pick<AiTask, 'status' | 'assignee' | 'payload'>>) {
  await ensureTasksTable()
  const updatedAt = nowIso()
  // build dynamic update
  const fields: string[] = []
  const values: any[] = []
  if (patch.status) { fields.push('status = ?'); values.push(patch.status) }
  if (patch.assignee !== undefined) { fields.push('assignee = ?'); values.push(patch.assignee) }
  if (patch.payload !== undefined) { fields.push('payload = ?'); values.push(JSON.stringify(patch.payload)) }
  fields.push('updatedAt = ?'); values.push(updatedAt)
  values.push(id)
  await prisma.$executeRawUnsafe(`UPDATE ai_tasks SET ${fields.join(', ')} WHERE id = ?`, ...values)
  const rows: any[] = await prisma.$queryRawUnsafe(`SELECT * FROM ai_tasks WHERE id = ?`, id)
  if (!rows.length) return null
  const r = rows[0]
  return {
    id: r.id, tenantId: r.tenantId, type: r.type, status: r.status, assignee: r.assignee,
    payload: JSON.parse(r.payload || '{}'), createdAt: r.createdAt, updatedAt: r.updatedAt
  } as AiTask
}
