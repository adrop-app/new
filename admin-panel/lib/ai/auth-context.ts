import { NextRequest } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { normalizeRole, AIChannel } from './policy'

export interface AiContext {
  userId?: string
  role?: string
  channel: AIChannel
  tenantId: string
}

export async function getAiContext(req: NextRequest, fallbackRole?: string): Promise<AiContext> {
  const auth = await verifyAuth(req)
  const headerRole = req.headers.get('x-role') || fallbackRole
  const rawRole = auth.user?.role || headerRole || 'customer'
  const channel = normalizeRole(rawRole)
  // In absence of a tenant mapping on the user, accept x-tenant-id header for backoffice; default to 'self'
  const tenantId = req.headers.get('x-tenant-id') || 'self'
  return {
    userId: (auth.success && auth.user?.userId) || undefined,
    role: rawRole,
    channel,
    tenantId,
  }
}
