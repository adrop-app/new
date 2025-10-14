import { prisma } from '@/lib/prisma'

type AIAction = 'AI_CHAT' | 'AI_TRAIN_ENQUEUE' | 'AI_FEEDBACK'

export async function logAI(action: AIAction, params: {
  userId?: string
  details?: any
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId || 'system',
        action,
        entityType: 'AI',
        entityId: undefined,
        details: JSON.stringify(params.details || {}),
        ipAddress: undefined,
        userAgent: undefined,
      },
    })
  } catch (e) {
    // swallow logging errors
    console.error('AI log error', e)
  }
}

export async function getAILogs(limit = 50) {
  const rows = await prisma.activityLog.findMany({
    where: { entityType: 'AI' },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return rows.map(r => ({
    id: r.id,
    userId: r.userId,
    action: r.action,
    createdAt: r.createdAt,
    details: safeParse(r.details),
  }))
}

export async function getAIStats(days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  const [chats, trains, feedbacks] = await Promise.all([
    prisma.activityLog.count({ where: { entityType: 'AI', action: 'AI_CHAT', createdAt: { gte: since } } }),
    prisma.activityLog.count({ where: { entityType: 'AI', action: 'AI_TRAIN_ENQUEUE', createdAt: { gte: since } } }),
    prisma.activityLog.count({ where: { entityType: 'AI', action: 'AI_FEEDBACK', createdAt: { gte: since } } }),
  ])
  return { since, chats, trains, feedbacks }
}

function safeParse(s?: string | null) {
  if (!s) return null
  try { return JSON.parse(s) } catch { return null }
}
