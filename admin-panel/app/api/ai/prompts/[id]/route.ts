import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAiContext } from '@/lib/ai/auth-context'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
  const ctx = await getAiContext(req, 'admin')
  if (ctx.channel === 'customer') return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    const item = await prisma.aiPrompt.findUnique({ where: { id: params.id } })
    if (!item) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
    return NextResponse.json({ item })
  } catch (e) {
    return NextResponse.json({ error: 'AI_PROMPT_GET_FAILED' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
  const ctx = await getAiContext(req, 'admin')
  if (ctx.channel === 'customer') return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    const body = await req.json()
    const item = await prisma.aiPrompt.update({ where: { id: params.id }, data: {
      name: body.name,
      category: body.category,
      content: body.content,
      variables: body.variables ? JSON.stringify(body.variables) : null,
      version: body.version,
      isActive: body.isActive,
    } })
    return NextResponse.json({ item })
  } catch (e) {
    return NextResponse.json({ error: 'AI_PROMPT_UPDATE_FAILED' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
  const ctx = await getAiContext(req, 'admin')
  if (ctx.channel === 'customer') return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    await prisma.aiPrompt.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'AI_PROMPT_DELETE_FAILED' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
