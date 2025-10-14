// Chat logs management for admin panel
import { prisma } from '@/lib/prisma'

interface ChatLog {
  id: string
  customerId?: string
  customerName?: string
  customerPhone?: string
  message: string
  response: string
  timestamp: Date
  channel: string
}

export async function ensureChatLogsTable() {
  try {
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS chat_logs (
        id TEXT PRIMARY KEY,
        customer_id TEXT,
        customer_name TEXT,
        customer_phone TEXT,
        message TEXT NOT NULL,
        response TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        channel TEXT DEFAULT 'customer-app'
      )
    `
    console.log('Chat logs table ensured')
  } catch (error) {
    console.error('Error ensuring chat logs table:', error)
  }
}

export async function saveChatLog(data: {
  customerId?: string
  customerName?: string
  customerPhone?: string
  message: string
  response: string
  channel?: string
}) {
  try {
    await ensureChatLogsTable()
    
    const id = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    await prisma.$executeRaw`
      INSERT INTO chat_logs (id, customer_id, customer_name, customer_phone, message, response, timestamp, channel)
      VALUES (${id}, ${data.customerId || null}, ${data.customerName || null}, ${data.customerPhone || null}, 
              ${data.message}, ${data.response}, datetime('now'), ${data.channel || 'customer-app'})
    `
    
    return { success: true, id }
  } catch (error) {
    console.error('Error saving chat log:', error)
    return { success: false, error: error.message }
  }
}

export async function getChatLogs(options: {
  limit?: number
  offset?: number
  customerId?: string
  search?: string
} = {}) {
  try {
    await ensureChatLogsTable()
    
    const { limit = 50, offset = 0, customerId, search } = options
    
    let whereClause = ''
    const params: any[] = []
    
    if (customerId) {
      whereClause += ' WHERE customer_id = ?'
      params.push(customerId)
    }
    
    if (search) {
      whereClause += customerId ? ' AND ' : ' WHERE '
      whereClause += '(message LIKE ? OR response LIKE ? OR customer_name LIKE ?)'
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }
    
    const query = `
      SELECT * FROM chat_logs 
      ${whereClause}
      ORDER BY timestamp DESC 
      LIMIT ? OFFSET ?
    `
    params.push(limit, offset)
    
    const logs = await prisma.$queryRawUnsafe(query, ...params) as ChatLog[]
    
    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM chat_logs ${whereClause}`
    const countParams = params.slice(0, -2) // Remove limit and offset
    const countResult = await prisma.$queryRawUnsafe(countQuery, ...countParams) as [{ count: number }]
    const total = countResult[0]?.count || 0
    
    return { 
      success: true, 
      logs: logs.map(log => ({
        ...log,
        timestamp: new Date(log.timestamp)
      })),
      total,
      hasMore: offset + limit < total
    }
  } catch (error) {
    console.error('Error fetching chat logs:', error)
    return { success: false, error: error.message, logs: [], total: 0, hasMore: false }
  }
}