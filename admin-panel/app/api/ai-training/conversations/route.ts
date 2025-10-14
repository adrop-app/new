import { NextRequest } from 'next/server'

// GET /api/ai-training/conversations
export async function GET(req: NextRequest) {
  try {
    // Mock data for now - you can replace with actual database calls
    const conversations = [
      {
        id: '1',
        userId: 'user_1',
        userName: 'احمد محمدی',
        messages: [
          {
            role: 'user',
            content: 'سلام، چه غذاهایی دارید؟',
            timestamp: new Date('2024-08-01T10:00:00Z')
          },
          {
            role: 'assistant',
            content: 'سلام! ما انواع غذاهای ایرانی و فرنگی داریم. چبرگر، پیتزا، کباب، قورمه سبزی و... چه چیزی میل دارید؟',
            timestamp: new Date('2024-08-01T10:00:30Z')
          }
        ],
        startTime: new Date('2024-08-01T10:00:00Z'),
        endTime: new Date('2024-08-01T10:15:00Z'),
        duration: 15,
        satisfaction: 5,
        tags: ['menu_inquiry', 'food_recommendation'],
        status: 'completed'
      },
      {
        id: '2',
        userId: 'user_2',
        userName: 'فاطمه احمدی',
        messages: [
          {
            role: 'user',
            content: 'سفارش من کجاست؟',
            timestamp: new Date('2024-08-01T11:00:00Z')
          },
          {
            role: 'assistant',
            content: 'لطفا شماره سفارش تان را بدهید تا وضعیت را چک کنم.',
            timestamp: new Date('2024-08-01T11:00:15Z')
          },
          {
            role: 'user',
            content: 'شماره 12345',
            timestamp: new Date('2024-08-01T11:00:45Z')
          },
          {
            role: 'assistant',
            content: 'سفارش شما در مرحله آماده‌سازی است و تا 10 دقیقه دیگر تحویل می‌شود.',
            timestamp: new Date('2024-08-01T11:01:00Z')
          }
        ],
        startTime: new Date('2024-08-01T11:00:00Z'),
        endTime: new Date('2024-08-01T11:05:00Z'),
        duration: 5,
        satisfaction: 4,
        tags: ['order_tracking', 'customer_support'],
        status: 'completed'
      },
      {
        id: '3',
        userId: 'user_3',
        userName: 'علی رضایی',
        messages: [
          {
            role: 'user',
            content: 'آیا تخفیف دارید؟',
            timestamp: new Date('2024-08-01T12:00:00Z')
          },
          {
            role: 'assistant',
            content: 'بله! برای اولین سفارش 20% تخفیف داریم. همچنین اگر عضو باشگاه مشتریان ما شوید تخفیف‌های بیشتری دریافت خواهید کرد.',
            timestamp: new Date('2024-08-01T12:00:20Z')
          }
        ],
        startTime: new Date('2024-08-01T12:00:00Z'),
        endTime: new Date('2024-08-01T12:03:00Z'),
        duration: 3,
        satisfaction: 5,
        tags: ['discount_inquiry', 'promotion'],
        status: 'completed'
      },
      {
        id: '4',
        userId: 'user_4',
        userName: 'مریم کریمی',
        messages: [
          {
            role: 'user',
            content: 'چجوری میتونم رزرو کنم؟',
            timestamp: new Date('2024-08-01T13:00:00Z')
          }
        ],
        startTime: new Date('2024-08-01T13:00:00Z'),
        endTime: null,
        duration: 0,
        satisfaction: null,
        tags: ['reservation_inquiry'],
        status: 'active'
      }
    ]

    return new Response(JSON.stringify(conversations), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    })
  } catch (error) {
    console.error('Conversations API Error:', error)
    return new Response(JSON.stringify({ 
      error: error.message 
    }), { 
      status: 500, 
      headers: { 'content-type': 'application/json' } 
    })
  }
}

// POST /api/ai-training/conversations
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Here you would typically save to database
    // For now, just return success
    
    return new Response(JSON.stringify({ 
      success: true,
      message: 'مکالمه با موفقیت ثبت شد'
    }), {
      status: 201,
      headers: { 'content-type': 'application/json' }
    })
  } catch (error) {
    console.error('Create Conversation Error:', error)
    return new Response(JSON.stringify({ 
      error: error.message 
    }), { 
      status: 500, 
      headers: { 'content-type': 'application/json' } 
    })
  }
}
