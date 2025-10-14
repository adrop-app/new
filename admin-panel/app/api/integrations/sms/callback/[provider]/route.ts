import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: { provider: string } }) {
  const body = await req.json().catch(() => ({}))
  // @ts-ignore – will be resolved after `npx prisma generate`
  await prisma.integrationLog.create({
    data: {
      source: 'sms',
      provider: params.provider,
      level: 'info',
      message: 'SMS callback received',
      data: body,
    },
  })
  return new Response('ok', { status: 200 })
}

export async function GET(_: NextRequest, { params }: { params: { provider: string } }) {
  return new Response(`callback for ${params.provider}`, { status: 200 })
}
