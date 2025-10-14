import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { buildRagFilter } from '@/lib/ai/policy'
import { embedTexts } from '@/lib/ai/embeddings'
import { upsertVectors } from '@/lib/ai/vector-store'
import { logAI } from '@/lib/ai/logger'

// NOTE: Minimal stub; actual parsing (pdf/docx) should be implemented server-side via libraries.
export async function POST(req: NextRequest) {
  try {
    const ctx = await getAiContext(req, 'admin')
    if (ctx.channel === 'customer') return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })

    // Expect multipart/form-data with file and optional docType
    const form = await req.formData()
    const file = form.get('file') as unknown as File | null
    const docType = String(form.get('docType') || 'rulesPublic')
    if (!file) return NextResponse.json({ error: 'FILE_REQUIRED' }, { status: 400 })

    const arrayBuffer = await file.arrayBuffer()
    const bytes = Buffer.from(arrayBuffer)

    const name = (file as any).name || 'document'
    let text = ''
    if (/\.json$/i.test(name)) {
      text = bytes.toString('utf8')
    } else if (/\.(txt)$/i.test(name)) {
      text = bytes.toString('utf8')
    } else {
      // Placeholder: PDF/DOCX parsers should be plugged here (pdf-parse/mammoth)
      text = bytes.toString('utf8')
    }

    const chunks = chunkText(text)
    const embeddings = await embedTexts(chunks)
    await upsertVectors(ctx.tenantId || 'self', docType, chunks.map((c, i) => ({ id: `${Date.now()}_${i}`, content: c, embedding: embeddings[i] })))

    const jobId = `upload_${Date.now()}`
    const ragFilter = buildRagFilter(ctx.channel, ctx.tenantId)
    await logAI('AI_TRAIN_ENQUEUE', { userId: ctx.userId, details: { tenantId: ctx.tenantId, mode: 'upload', jobId, size: bytes.length, docType, ragFilter } })
  return NextResponse.json({ status: 'queued', jobId, bytes: bytes.length, docType, chunks: chunks.length })
  } catch (e: any) {
    console.error('AI_UPLOAD_FAILED', e)
    return NextResponse.json({ error: 'AI_UPLOAD_FAILED', message: String(e?.message || e) }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'

function chunkText(text: string, maxLen = 800) {
  const parts: string[] = []
  let i = 0
  while (i < text.length) { parts.push(text.slice(i, i + maxLen)); i += maxLen }
  return parts.filter(Boolean)
}
