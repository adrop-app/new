import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAiContext } from '@/lib/ai/auth-context'

export async function GET(req: NextRequest) {
  try {
  const ctx = await getAiContext(req, 'admin')
  if (ctx.channel === 'customer') return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q') || undefined
    const active = searchParams.get('active')
    const where: any = {}
    if (q) where.OR = [{ name: { contains: q } }, { content: { contains: q } }]
    if (active === 'true') where.isActive = true
    if (active === 'false') where.isActive = false

    const items = await prisma.aiPrompt.findMany({ where, orderBy: { updatedAt: 'desc' }, take: 100 })
    return NextResponse.json({ items })
  } catch (e) {
    return NextResponse.json({ error: 'AI_PROMPTS_LIST_FAILED' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
  const ctx = await getAiContext(req, 'admin')
  if (ctx.channel === 'customer') return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    const body = await req.json()
    const prompt = await prisma.aiPrompt.create({
      data: {
        name: body.name,
        category: body.category || 'system',
        content: body.content,
        variables: body.variables ? JSON.stringify(body.variables) : null,
        version: body.version || '1.0',
        isActive: body.isActive ?? true,
      },
    })
    return NextResponse.json({ prompt })
  } catch (e) {
    return NextResponse.json({ error: 'AI_PROMPT_CREATE_FAILED' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
