import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET /go/[slug]?url=<encoded>
// If slug matches a Campaign id, increment click metric and redirect to provided url (or fallback '/')
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const url = searchParams.get('url')
    const target = url && decodeURIComponent(url)
    const fallback = '/' // fallback if no url provided

    // Try to find campaign by id == slug
    const campaign = await prisma.campaign.findUnique({ where: { id: params.slug } })

    if (campaign) {
      // bump click metric
      let metrics: Record<string, any>
      try {
        metrics = campaign.metrics ? JSON.parse(campaign.metrics as unknown as string) : {}
      } catch {
        metrics = {}
      }
      metrics.clicks = Number(metrics.clicks || 0) + 1
      await prisma.campaign.update({ where: { id: campaign.id }, data: { metrics: JSON.stringify(metrics) } })
    }

    if (target && /^https?:\/\//i.test(target)) {
      return NextResponse.redirect(target, { status: 302 })
    }
    return NextResponse.redirect(fallback, { status: 302 })
  } catch (error) {
    console.error('Redirect error:', error)
    return NextResponse.redirect('/', { status: 302 })
  }
}
