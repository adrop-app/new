import { NextResponse } from 'next/server'

export async function GET() {
  const base = process.env.AI_BASE_URL || 'http://localhost:11434'
  const provider = (process.env.AI_PROVIDER || 'ollama').toLowerCase()
  const model = process.env.AI_MODEL || 'tinyllama'
  const embed = process.env.AI_EMBED_MODEL || 'all-minilm'
  const out: any = { provider, base, model, embed, reachable: false }
  try {
    const r = await fetch(`${base}/api/tags`).catch(() => null)
    out.reachable = !!(r && r.ok)
    if (r && r.ok) {
      const tags = await r.json().catch(() => null)
      out.tags = tags
    }
  } catch {}
  return NextResponse.json(out)
}

export const dynamic = 'force-dynamic'
