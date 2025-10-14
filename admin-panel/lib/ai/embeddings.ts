async function doFetchWithTimeout(url: string, init: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 8000, ...rest } = init
  const controller = new AbortController()
  const t = setTimeout(() => controller.abort('timeout'), timeoutMs)
  try {
    return await fetch(url, { ...rest, signal: controller.signal })
  } finally {
    clearTimeout(t)
  }
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const provider = (process.env.AI_PROVIDER || 'ollama').toLowerCase()
  const base = process.env.AI_BASE_URL || 'http://localhost:11434'
  const model = process.env.AI_EMBED_MODEL || 'all-minilm'
  try {
    if (provider === 'ollama') {
      // Ollama embeddings: POST /api/embeddings { model, prompt }
      const vectors: number[][] = []
      for (const t of texts) {
        const r = await doFetchWithTimeout(`${base}/api/embeddings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, prompt: t }), timeoutMs: 4000 })
        const j = await r.json()
        if (!r.ok || !j?.embedding) throw new Error('embed_failed')
        vectors.push(j.embedding)
      }
      return vectors
    }
  } catch (e) {
    // fall through
  }
  // Fallback: simple hash-based pseudo-embedding (not production)
  return texts.map(t => {
    const v = new Array(64).fill(0)
    for (let i = 0; i < t.length; i++) v[i % 64] += t.charCodeAt(i) / 255
    return v
  })
}

function isLikelyPersian(text: string): boolean {
  const fa = (text.match(/[\u0600-\u06FF]/g) || []).length
  const en = (text.match(/[A-Za-z]/g) || []).length
  const len = text.length
  // Heuristic: treat short replies as OK; otherwise expect more Persian than English
  if (len < 20) return fa >= 3
  return fa >= en && fa >= 10
}

async function translateToPersianIfNeeded(text: string, provider: string, base: string, model: string): Promise<string> {
  try {
    if (isLikelyPersian(text)) return text
    if (provider === 'ollama') {
      const prompt = `فقط و فقط به زبان فارسی و روان بازنویسی/ترجمه کن. از نوشتن کلمه انگلیسی خودداری کن.\n\nمتن:\n<<<${text}>>>\n\nخروجی:`
      const r = await fetch(`${base}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt, stream: false })
      })
      const j = await r.json()
      if (j?.response && typeof j.response === 'string') return j.response as string
    }
  } catch (_) {
    // fall through
  }
  return text
}

export async function generateWithLLM(prompt: string): Promise<string | null> {
  const provider = (process.env.AI_PROVIDER || 'ollama').toLowerCase()
  const base = process.env.AI_BASE_URL || 'http://localhost:11434'
  const model = process.env.AI_MODEL || 'tinyllama'
  const numPredict = parseInt(process.env.AI_MAX_TOKENS || '180', 10)
  const timeoutMs = parseInt(process.env.AI_TIMEOUT_MS || '12000', 10)
  try {
    if (provider === 'ollama') {
      // Ollama generate: POST /api/generate { model, prompt, stream: false }
      const body = {
        model,
        prompt,
        stream: false,
        options: {
          num_predict: numPredict,
          temperature: 0.4,
          top_p: 0.9,
          repeat_penalty: 1.1,
        }
      }
      const r = await doFetchWithTimeout(`${base}/api/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), timeoutMs })
      const j = await r.json()
      if (j?.response && typeof j.response === 'string') {
        const raw = j.response as string
        // Ensure Persian output regardless of model behavior
        return await translateToPersianIfNeeded(raw, provider, base, model)
      }
    }
  } catch (e) {
    // ignore
  }
  // Return null to signal caller to use a deterministic fallback answer
  return null
}
