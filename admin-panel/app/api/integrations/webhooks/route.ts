import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const list = await prisma.webhookSubscription.findMany({ orderBy: { event: 'asc' } })
  return new Response(JSON.stringify(list), { status: 200, headers: { 'content-type': 'application/json' } })
}

export async function PUT(req: NextRequest) {
  const body = await req.json()
  const items = Array.isArray(body) ? body : [body]
  const results = [] as any[]
  for (const it of items) {
    const { event, url, enabled } = it as { event: string; url: string; enabled: boolean }
  const up = await prisma.webhookSubscription.upsert({
      where: { event },
      create: { event, url, enabled: !!enabled },
      update: { url, enabled: !!enabled },
    })
    results.push(up)
  }
  return new Response(JSON.stringify(results), { status: 200, headers: { 'content-type': 'application/json' } })
}
