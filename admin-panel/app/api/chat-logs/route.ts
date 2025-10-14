import { NextRequest, NextResponse } from 'next/server'
import { getChatLogs, saveChatLog } from '@/lib/chat-logs'
import { verifyAuthToken } from '@/lib/users'

// GET /api/chat-logs - دریافت لیست مکالمات
export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const token = request.cookies.get('auth_token')?.value
    if (!token) {
      return NextResponse.json({ success: false, error: 'احراز هویت ناموفق' }, { status: 401 })
    }

    const authResult = verifyAuthToken(token)
    if (!authResult.success) {
      return NextResponse.json({ success: false, error: 'دسترسی غیرمجاز' }, { status: 401 })
    }

    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '20')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    const customerId = url.searchParams.get('customerId') || undefined
    const search = url.searchParams.get('search') || undefined

    const result = await getChatLogs({ limit, offset, customerId, search })
    
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: {
        logs: result.logs,
        pagination: {
          total: result.total,
          limit,
          offset,
          hasMore: result.hasMore
        }
      }
    })
  } catch (error) {
    console.error('Chat logs API error:', error)
    return NextResponse.json({ success: false, error: 'خطای سرور' }, { status: 500 })
  }
}

// POST /api/chat-logs - ذخیره مکالمه جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customerId, customerName, customerPhone, message, response, channel } = body

    if (!message || !response) {
      return NextResponse.json({ 
        success: false, 
        error: 'پیام و پاسخ الزامی هستند' 
      }, { status: 400 })
    }

    const result = await saveChatLog({
      customerId,
      customerName,
      customerPhone,
      message,
      response,
      channel
    })

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: result.id })
  } catch (error) {
    console.error('Save chat log error:', error)
    return NextResponse.json({ success: false, error: 'خطای سرور' }, { status: 500 })
  }
}