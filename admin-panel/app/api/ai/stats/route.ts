import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { prisma } from '@/lib/prisma'
import { getAIStats } from '@/lib/ai/logger'

export async function GET(req: NextRequest) {
  try {
    const ctx = await getAiContext(req)
    const tenantId = ctx.tenantId || 'self'
    // Ensure table, then count rows
    try {
      await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ai_vectors (
        id TEXT PRIMARY KEY,
        tenantId TEXT,
        docType TEXT,
        content TEXT,
        embedding TEXT,
        updatedAt TEXT
      )`)
    } catch {}
    const rows: any[] = await prisma.$queryRawUnsafe(`SELECT COUNT(1) as c FROM ai_vectors WHERE tenantId = ?`, tenantId)
    const total = Number(rows?.[0]?.c || 0)
    const stats = await getAIStats?.(7).catch?.(() => null)
    return NextResponse.json({ tenantId, totalChunks: total, recent: stats ?? null })
  } catch (e: any) {
    return NextResponse.json({ error: 'AI_STATS_FAILED', message: String(e?.message || e) }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
