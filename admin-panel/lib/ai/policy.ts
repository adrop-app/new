// Centralized AI data access policy & sanitization utilities
// Ensures tenant isolation, role-based field allowlists, and PII redaction

export type AIChannel = 'customer' | 'admin' | 'superadmin'

export function normalizeRole(role?: string): AIChannel {
  const r = (role || '').toLowerCase()
  if (r === 'super_admin' || r === 'superadmin') return 'superadmin'
  if (r === 'admin' || r === 'manager' || r === 'owner') return 'admin'
  // any other role (cashier/kitchen/waiter/support) should be treated as admin-side assistant by default in backoffice
  if (r === 'cashier' || r === 'kitchen' || r === 'waiter' || r === 'courier' || r === 'support') return 'admin'
  return 'customer'
}

// DocTypes used for RAG chunk metadata
// Keep in sync with your indexing pipeline
export type DocType =
  | 'menu' | 'ingredients' | 'allergens' | 'faq' | 'promos' | 'rulesPublic'
  | 'rulesInternal' | 'staffNotesSafe' | 'staffNotesRestricted'
  | 'ordersAggregate' | 'reservationsAggregate' | 'inventoryAggregate'

export function allowedDocTypes(channel: AIChannel): DocType[] {
  if (channel === 'customer') {
    return ['menu', 'ingredients', 'allergens', 'faq', 'promos', 'rulesPublic']
  }
  // admin & superadmin can access aggregates and internal safe notes
  return ['menu', 'ingredients', 'allergens', 'faq', 'promos', 'rulesPublic', 'rulesInternal', 'staffNotesSafe', 'ordersAggregate', 'reservationsAggregate', 'inventoryAggregate']
}

export function buildRagFilter(channel: AIChannel, tenantId?: string) {
  return {
    tenantId: tenantId || 'self',
    docType: { in: allowedDocTypes(channel) },
  }
}

// Basic PII redaction for free-text answers
export function redactPII(text: string): string {
  if (!text) return text
  // redact phone numbers and emails
  const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
  const phoneRegex = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)?\d{3}[\s-]?\d{4}/g
  return text.replace(emailRegex, '[redacted-email]').replace(phoneRegex, '[redacted-phone]')
}

// Allowlist fields by entity per channel
export function allowlistForEntity(channel: AIChannel, entity: 'customer' | 'order' | 'reservation' | 'table' | 'menuItem'): string[] {
  if (entity === 'menuItem') {
    const base = ['id', 'name', 'description', 'price', 'discountPrice', 'ingredients', 'allergens', 'preparationTime', 'tags', 'isAvailable']
    // For admin views we allow aggregate metrics
    return channel === 'customer' ? base : [...base, 'sold', 'margin']
  }
  if (entity === 'table') {
    return channel === 'customer' ? ['number', 'type', 'status', 'capacity'] : ['id', 'number', 'type', 'status', 'capacity', 'notes']
  }
  if (entity === 'order') {
    return channel === 'customer'
      ? ['orderNumber', 'status', 'items', 'total', 'createdAt', 'estimatedTime']
      : ['id', 'orderNumber', 'status', 'type', 'totalAmount', 'discountAmount', 'tax', 'paymentStatus', 'tableNumber', 'priority', 'createdAt']
  }
  if (entity === 'reservation') {
    return channel === 'customer'
      ? ['code', 'tableNumber', 'date', 'time', 'status']
      : ['id', 'tableNumber', 'date', 'time', 'status', 'guestCount', 'notes']
  }
  if (entity === 'customer') {
    return channel === 'customer'
      ? ['id', 'name', 'tier']
      : ['id', 'name', 'tier', 'status', 'createdAt'] // no phone/email by default to the model
  }
  return []
}

export function pickAllowlisted<T extends Record<string, any>>(obj: T, fields: string[]): Partial<T> {
  const out: Partial<T> = {}
  for (const k of fields) if (k in obj) (out as any)[k] = obj[k]
  return out
}

export function sanitizeRows(channel: AIChannel, entity: Parameters<typeof allowlistForEntity>[1], rows: any[]): any[] {
  const fields = allowlistForEntity(channel, entity)
  return rows.map(r => pickAllowlisted(r, fields))
}

export function sanitizeAnswer(channel: AIChannel, answer: string) {
  return channel === 'customer' ? redactPII(answer) : answer
}

export function allowedActions(channel: AIChannel): string[] {
  if (channel === 'customer') return ['show_menu', 'create_order', 'track_order', 'show_faq']
  if (channel === 'admin') return ['show_report', 'open_orders', 'low_inventory', 'export']
  return ['show_report', 'export', 'open_admin_tools']
}
