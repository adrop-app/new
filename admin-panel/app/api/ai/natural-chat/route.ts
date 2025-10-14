import { NextRequest, NextResponse } from 'next/server'

const OLLAMA_URL = process.env.AI_BASE_URL || 'http://localhost:11434'
const MODEL = process.env.AI_MODEL || 'tinyllama'

// Natural chat with conversation style and guardrails
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { message, context = {}, history = [] } = body || {}

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'پیام نامعتبر است' }, { status: 400 })
    }

    const instructions = `
شما دستیار هوشمند A-DROP هستید. فارسی پاسخ بده.
- کوتاه، محترمانه، و دقیق
- اگر مطمئن نیستی، از کاربر سؤال شفاف‌ساز بپرس
- اگر موضوع خارج از حوزه رستوران است، مودبانه راهنمایی کن`

    const contextString = Object.entries(context)
      .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
      .join('\n')

    const preface = contextString ? `زمینه:
${contextString}
---` : ''

    const prompt = [
      instructions,
      preface,
      ...history.map((h: any) => `${h.role}: ${h.content}`),
      `user: ${message}`
    ].filter(Boolean).join('\n')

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
    console.error('natural-chat error', err)
    return NextResponse.json({ success: false, error: 'خطای داخلی' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, model: MODEL })
}
