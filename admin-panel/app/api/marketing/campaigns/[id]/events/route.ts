import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// POST /api/marketing/campaigns/[id]/events
// Body: { type: 'impression'|'click'|'dismiss'|'goal', meta?: any }
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const type = String(body?.type || '').toLowerCase()
    if (!['impression', 'click', 'dismiss', 'goal'].includes(type)) {
      return NextResponse.json({ success: false, error: 'Invalid event type' }, { status: 400 })
    }

    const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
    if (!campaign) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 })
    }

    // metrics is stored as JSON string on Campaign model
    let metrics: Record<string, any>
    try {
      metrics = campaign.metrics ? JSON.parse(campaign.metrics as unknown as string) : {}
    } catch {
      metrics = {}
    }

    // Normalize counters
    metrics.impressions = Number(metrics.impressions || 0)
    metrics.clicks = Number(metrics.clicks || 0)
    metrics.dismisses = Number(metrics.dismisses || 0)
    metrics.goals = Number(metrics.goals || 0)

    switch (type) {
      case 'impression':
        metrics.impressions += 1
        break
      case 'click':
        metrics.clicks += 1
        break
      case 'dismiss':
        metrics.dismisses += 1
        break
      case 'goal':
        metrics.goals += 1
        break
    }

    // Optionally keep a small rolling log size-limited (meta is optional)
    if (body?.meta) {
      const now = new Date().toISOString()
      const entry = { t: type, ts: now, meta: body.meta }
      const list = Array.isArray(metrics.events) ? metrics.events : []
      list.push(entry)
      // keep last 100 to avoid unbounded growth
      metrics.events = list.slice(-100)
    }

    const updated = await prisma.campaign.update({
      where: { id: params.id },
      data: { metrics: JSON.stringify(metrics) }
    })

    return NextResponse.json({ success: true, data: { id: updated.id, metrics } })
  } catch (error) {
    console.error('Error logging campaign event:', error)
    return NextResponse.json({ success: false, error: 'Failed to log event' }, { status: 500 })
  }
}
