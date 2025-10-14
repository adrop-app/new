import { prisma } from '@/lib/prisma'

type VectorRow = {
  id: string
  tenantId: string
  docType: string
  content: string
  embedding: Buffer // store as JSON string or blob
  updatedAt: Date
}

async function ensureTable() {
  // Create table & indexes with separate statements for Prisma/SQLite compatibility
  try {
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS ai_vectors (
        id TEXT PRIMARY KEY,
        tenantId TEXT,
        docType TEXT,
        content TEXT,
        embedding TEXT,
        updatedAt TEXT
      )`
    )
  } catch {}
  try { await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_ai_vectors_tenant ON ai_vectors(tenantId)`) } catch {}
  try { await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_ai_vectors_doctype ON ai_vectors(docType)`) } catch {}
}

export async function upsertVectors(tenantId: string, docType: string, chunks: { id: string, content: string, embedding: number[] }[]) {
  await ensureTable()
  for (const c of chunks) {
    try {
      await prisma.$executeRawUnsafe(
        `INSERT INTO ai_vectors (id, tenantId, docType, content, embedding, updatedAt) VALUES (?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(id) DO UPDATE SET content=excluded.content, embedding=excluded.embedding, updatedAt=excluded.updatedAt`,
        c.id, tenantId, docType, c.content, JSON.stringify(c.embedding)
      )
    } catch {
      // fallback without upsert if ON CONFLICT not supported in env
      try {
        await prisma.$executeRawUnsafe(
          `INSERT OR REPLACE INTO ai_vectors (id, tenantId, docType, content, embedding, updatedAt) VALUES (?, ?, ?, ?, ?, datetime('now'))`,
          c.id, tenantId, docType, c.content, JSON.stringify(c.embedding)
        )
      } catch {}
    }
  }
}

export async function searchVectors(tenantId: string, queryEmbedding: number[], limit = 5) {
  await ensureTable()
  const rows: any[] = await prisma.$queryRawUnsafe(`SELECT id, tenantId, docType, content, embedding, updatedAt FROM ai_vectors WHERE tenantId = ?`, tenantId)
  const scored = rows.map(r => {
    let emb: number[] = []
    try { emb = JSON.parse(r.embedding || '[]') } catch {}
    const score = cosineSim(queryEmbedding, emb)
    return { id: r.id, tenantId: r.tenantId, docType: r.docType, content: r.content, score }
  })
  scored.sort((a,b) => b.score - a.score)
  return scored.slice(0, limit)
}

function cosineSim(a: number[], b: number[]) {
  if (!a.length || !b.length) return 0
  let dot = 0, na = 0, nb = 0
  const n = Math.min(a.length, b.length)
  for (let i = 0; i < n; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i] }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1)
}
