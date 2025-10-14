import { NextRequest, NextResponse } from 'next/server'

const OLLAMA_URL = process.env.AI_BASE_URL || 'http://localhost:11434'
const MODEL = process.env.AI_MODEL || 'tinyllama'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { message, history = [] } = body || {}

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'پیام نامعتبر است' }, { status: 400 })
    }

    // ساخت prompt ساده و سریع
    const system = 'تو یک دستیار سبک و سریع هستی. پاسخ کوتاه و دقیق بده.'
    const prompt = [system, ...history.map((h: any) => `${h.role}: ${h.content}`), `user: ${message}`]
      .filter(Boolean)
      .join('\n')

    // فراخوانی Ollama
    const r = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt, stream: false })
    })

    if (!r.ok) {
      const text = await r.text()
      return NextResponse.json({ success: false, error: 'خطا از مدل', details: text }, { status: 502 })
    }

    const data = await r.json()

    return NextResponse.json({ success: true, reply: data.response?.trim() ?? '' })
  } catch (err) {
    console.error('fast-chat error', err)
    return NextResponse.json({ success: false, error: 'خطای داخلی' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, model: MODEL })
}
