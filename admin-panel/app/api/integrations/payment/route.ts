import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { encryptJSON } from '@/lib/crypto'

// GET /api/integrations/payment?provider=zarinpal
export async function GET(req: NextRequest) {
  try {
    console.log('Payment API called')
    const { searchParams } = new URL(req.url)
    const provider = searchParams.get('provider') || 'zarinpal'
    console.log('Provider:', provider)
    const cfg = await prisma.integrationConfig.findFirst({ where: { kind: 'payment', provider } })
    console.log('Config found:', cfg)
    return new Response(JSON.stringify(cfg), { status: 200, headers: { 'content-type': 'application/json' } })
  } catch (error) {
    console.error('Payment API Error:', error)
    return new Response(JSON.stringify({ 
      error: error.message, 
      stack: error.stack,
      provider: req.nextUrl.searchParams.get('provider')
    }), { 
      status: 500, 
      headers: { 'content-type': 'application/json' } 
    })
  }
}

// PUT /api/integrations/payment
export async function PUT(req: NextRequest) {
  const body = await req.json()
  const { provider, enabled, sandbox, settings, secrets } = body as {
    provider: string
    enabled: boolean
    sandbox: boolean
    settings: Record<string, any>
    secrets?: Record<string, any>
  }
  if (!provider) return new Response('provider required', { status: 400 })

  const encrypted = secrets ? encryptJSON(secrets) : null
  const upserted = await prisma.integrationConfig.upsert({
    where: { id: `${provider}_payment` },
    create: {
      id: `${provider}_payment`,
      kind: 'payment',
      provider,
      enabled: !!enabled,
      sandbox: !!sandbox,
      settings: settings || {},
      secrets: encrypted || undefined,
    },
    update: {
      enabled: !!enabled,
      sandbox: !!sandbox,
      settings: settings || {},
      secrets: encrypted || undefined,
    }
  })
  return new Response(JSON.stringify(upserted), { status: 200, headers: { 'content-type': 'application/json' } })
}
