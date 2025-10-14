import { NextRequest, NextResponse } from 'next/server'
import { buildRagFilter, normalizeRole } from '@/lib/ai/policy'
import { getAiContext } from '@/lib/ai/auth-context'
import { logAI } from '@/lib/ai/logger'
import { embedTexts } from '@/lib/ai/embeddings'
import { upsertVectors } from '@/lib/ai/vector-store'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
  const ctx = await getAiContext(req, body?.role)
  const tenantId = ctx.tenantId
    const payload = body?.payload ?? {}
    const mode = body?.mode ?? 'delta'
  const role = body?.role ?? ctx.role ?? 'admin'
  const channel = ctx.channel || normalizeRole(role)

    // Only admin/superadmin can train tenant indices
    if (channel === 'customer') {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    }

    // Build filter to attach as metadata in indexing pipeline
    const ragFilter = buildRagFilter(channel, tenantId)

    // TODO: enqueue a background job to (re)index content into vector store
    const jobId = `job_${Date.now()}`

    // Minimal inline indexing for JSON payload
    if (payload && typeof payload === 'object') {
      const toText = (val: any) => typeof val === 'string' ? val : JSON.stringify(val)
      const docs: { type: string; text: string }[] = []
      if (payload.menu) docs.push({ type: 'menu', text: toText(payload.menu) })
      if (payload.ingredients) docs.push({ type: 'ingredients', text: toText(payload.ingredients) })
      if (payload.rules) docs.push({ type: 'rulesPublic', text: toText(payload.rules) })
      if (payload.faq) docs.push({ type: 'faq', text: toText(payload.faq) })
      if (payload.promos) docs.push({ type: 'promos', text: toText(payload.promos) })
      const chunks = docs.flatMap(d => d.text ? chunkText(d.text).map((t, i) => ({ docType: d.type, id: `${d.type}_${Date.now()}_${i}`, content: t })) : [])
      const embeddings = await embedTexts(chunks.map(c => c.content))
      await upsertVectors(tenantId || 'self', 'mixed', chunks.map((c, i) => ({ id: c.id, content: c.content, embedding: embeddings[i] })))
    }

  await logAI('AI_TRAIN_ENQUEUE', { userId: ctx.userId, details: { tenantId, mode, jobId, size: Object.keys(payload || {}).length } })
  return NextResponse.json({ status: 'queued', version: Date.now(), tenantId, mode, jobId, meta: { ragFilter, size: Object.keys(payload || {}).length } })
  } catch (e: any) {
    console.error('AI_TRAIN_FAILED', e)
    return NextResponse.json({ error: 'AI_TRAIN_FAILED', message: String(e?.message || e) }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'

function chunkText(text: string, maxLen = 800) {
  const parts: string[] = []
  let i = 0
  while (i < text.length) { parts.push(text.slice(i, i + maxLen)); i += maxLen }
  return parts.filter(Boolean)
}
