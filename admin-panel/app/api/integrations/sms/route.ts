import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { encryptJSON } from '@/lib/crypto'

// GET /api/integrations/sms?provider=smsir
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const provider = searchParams.get('provider') || 'smsir'
  const cfg = await prisma.integrationConfig.findFirst({ where: { kind: 'sms', provider } })
  return new Response(JSON.stringify(cfg), { status: 200, headers: { 'content-type': 'application/json' } })
}

// PUT /api/integrations/sms
export async function PUT(req: NextRequest) {
  const body = await req.json()
  const { provider, enabled, settings, secrets } = body as {
    provider: string
    enabled: boolean
    settings: Record<string, any>
    secrets?: Record<string, any>
  }
  if (!provider) return new Response('provider required', { status: 400 })

  const encrypted = secrets ? encryptJSON(secrets) : null
  const upserted = await prisma.integrationConfig.upsert({
    where: { id: `${provider}_sms` },
    create: {
      id: `${provider}_sms`,
      kind: 'sms',
      provider,
      enabled: !!enabled,
      sandbox: false,
      settings: settings || {},
      secrets: encrypted || undefined,
    },
    update: {
      enabled: !!enabled,
      settings: settings || {},
      secrets: encrypted || undefined,
    }
  })
  return new Response(JSON.stringify(upserted), { status: 200, headers: { 'content-type': 'application/json' } })
}
