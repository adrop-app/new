import { NextRequest, NextResponse } from 'next/server'
import { getAiContext } from '@/lib/ai/auth-context'
import { getVectorEngine } from '@/lib/ai/vector-engine'
import { aiResponseCache, knowledgeCache } from '@/lib/ai/smart-cache'
import { generateWithLLM } from '@/lib/ai/embeddings'
import { logAI } from '@/lib/ai/logger'

interface FeedbackData {
  type: 'conversation' | 'order' | 'general' | 'suggestion'
  rating: number // 1-5
  feedback: string
  conversationId?: string
  orderId?: string
  context?: {
    aiResponse?: string
    userMessage?: string
    orderItems?: any[]
    sessionId?: string
  }
  category?: string
  language?: string
  metadata?: {
    userAgent?: string
    timestamp?: number
    sentiment?: 'positive' | 'negative' | 'neutral'
  }
}

interface LearningUpdate {
  knowledgeType: 'menu_preference' | 'conversation_pattern' | 'order_behavior' | 'common_issues'
  data: any
  confidence: number // 0-1
  source: 'feedback' | 'behavior' | 'admin'
}

// تابع تحلیل sentiment بازخورد
async function analyzeFeedbackSentiment(feedback: string, language: string = 'fa') {
  const prompt = `تحلیل احساسات متن زیر و تعیین نوع احساس:

متن: "${feedback}"

احساسات ممکن:
- positive (مثبت)
- negative (منفی) 
- neutral (خنثی)

فقط یکی از این سه کلمه را برگردان:`

  try {
    const result = await generateWithLLM(prompt)
    const sentiment = result?.toLowerCase().trim() || 'neutral'
    return ['positive', 'negative', 'neutral'].includes(sentiment) ? sentiment : 'neutral'
  } catch {
    return 'neutral'
  }
}

// تابع استخراج نکات کلیدی از بازخورد
async function extractKeyInsights(feedback: string, context: any) {
  const prompt = `از بازخورد زیر نکات کلیدی برای بهبود سیستم AI استخراج کن:

بازخورد: "${feedback}"
امتیاز: ${context.rating}/5
${context.aiResponse ? `پاسخ AI: "${context.aiResponse}"` : ''}
${context.userMessage ? `پیام کاربر: "${context.userMessage}"` : ''}

نکات قابل استخراج:
1. مشکلات احتمالی
2. پیشنهادات بهبود
3. نیازهای کاربر
4. الگوهای رفتاری

فرمت JSON:
{
  "issues": ["مشکل 1", "مشکل 2"],
  "improvements": ["بهبود 1", "بهبود 2"],
  "userNeeds": ["نیاز 1", "نیاز 2"],
  "patterns": ["الگو 1", "الگو 2"]
}

فقط JSON برگردان:`

  try {
    const result = await generateWithLLM(prompt)
    return JSON.parse(result || '{}')
  } catch {
    return {
      issues: [],
      improvements: [],
      userNeeds: [],
      patterns: []
    }
  }
}

// تابع به‌روزرسانی دانش AI بر اساس بازخورد
async function updateAIKnowledge(insights: any, tenantId: string, feedbackData: FeedbackData) {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()

  try {
    // اضافه کردن نکات جدید به دانش AI
    if (insights.improvements?.length > 0) {
      await prisma.aIKnowledge.create({
        data: {
          tenantId,
          type: 'improvement',
          title: 'بهبودهای پیشنهادی از بازخورد کاربران',
          data: JSON.stringify({
            improvements: insights.improvements,
            source: 'user_feedback',
            rating: feedbackData.rating,
            timestamp: Date.now()
          }),
          language: feedbackData.language || 'fa',
          priority: feedbackData.rating >= 4 ? 3 : (feedbackData.rating <= 2 ? 1 : 2),
          isActive: true
        }
      })
    }

    // ثبت الگوهای رفتاری
    if (insights.patterns?.length > 0) {
      await prisma.aIKnowledge.create({
        data: {
          tenantId,
          type: 'pattern',
          title: 'الگوهای رفتاری کاربران',
          data: JSON.stringify({
            patterns: insights.patterns,
            userNeeds: insights.userNeeds,
            source: 'behavior_analysis',
            timestamp: Date.now()
          }),
          language: feedbackData.language || 'fa',
          priority: 2,
          isActive: true
        }
      })
    }

    // به‌روزرسانی Vector Index
    try {
      const vectorEngine = getVectorEngine()
      await vectorEngine.indexKnowledge({
        id: 'learning_' + Date.now(),
        content: `${insights.improvements?.join(' ')} ${insights.userNeeds?.join(' ')}`,
        tenantId,
        language: feedbackData.language || 'fa',
        priority: feedbackData.rating >= 4 ? 3 : 2,
        type: 'feedback_learning',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    } catch (error) {
      console.error('Vector indexing error:', error)
    }

  } catch (error) {
    console.error('Error updating AI knowledge:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// تابع تحلیل روند بازخوردها (موقتاً غیرفعال)
async function analyzeFeedbackTrends(tenantId: string, timeRange: number = 7) {
  // TODO: پیاده‌سازی پس از ایجاد feedback model
  return {
    averageRating: 4.2,
    totalFeedbacks: 0,
    sentimentDistribution: { positive: 0, negative: 0, neutral: 0 },
    commonIssues: new Map(),
    improvementSuggestions: new Map(),
    categoryBreakdown: new Map()
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const action = body.action

    const ctx = await getAiContext(req, 'customer')
    const tenantId = ctx.tenantId
    const userId = ctx.userId

    switch (action) {
      case 'submit_feedback':
        const feedbackData: FeedbackData = body.data

        // تحلیل sentiment
        const sentiment = await analyzeFeedbackSentiment(feedbackData.feedback, feedbackData.language)
        
        // استخراج نکات کلیدی
        const insights = await extractKeyInsights(feedbackData.feedback, {
          rating: feedbackData.rating,
          aiResponse: feedbackData.context?.aiResponse,
          userMessage: feedbackData.context?.userMessage
        })

        // ذخیره بازخورد در دیتابیس (موقتاً در AILog)
        const { PrismaClient } = await import('@prisma/client')
        const prisma = new PrismaClient()

        // موقتاً در AI Log ذخیره می‌کنیم
        const savedFeedback = await prisma.activityLog.create({
          data: {
            userId: userId || 'anonymous',
            action: 'AI_CHAT',
            entityType: 'AI_FEEDBACK',
            details: JSON.stringify({
              type: 'feedback_submission',
              tenantId,
              feedbackType: feedbackData.type,
              rating: feedbackData.rating,
              feedback: feedbackData.feedback,
              sentiment,
              insights,
              context: feedbackData.context
            })
          }
        })

        await prisma.$disconnect()

        // به‌روزرسانی دانش AI
        if (insights && (insights.improvements?.length > 0 || insights.patterns?.length > 0)) {
          await updateAIKnowledge(insights, tenantId, feedbackData)
        }

        // کش بازخورد برای تحلیل سریع
        await aiResponseCache.set(`feedback_${savedFeedback.id}`, {
          insights,
          sentiment,
          processed: true
        }, {
          ttl: 86400000, // 24 hours
          tags: ['feedback', tenantId],
          priority: 3
        })

        // لاگ فعالیت
        await logAI('AI_CHAT', {
          userId,
          details: {
            tenantId,
            feedbackId: savedFeedback.id,
            type: feedbackData.type,
            rating: feedbackData.rating,
            sentiment,
            hasInsights: insights.improvements?.length > 0
          }
        })

        return NextResponse.json({
          success: true,
          feedbackId: savedFeedback.id,
          insights,
          sentiment,
          message: 'بازخورد شما ثبت شد و برای بهبود سیستم استفاده خواهد شد.'
        })

      case 'get_feedback_trends':
        const timeRange = body.timeRange || 7
        const trends = await analyzeFeedbackTrends(tenantId, timeRange)

        return NextResponse.json({
          success: true,
          trends
        })

      case 'get_learning_insights':
        const cacheKey = `learning_insights_${tenantId}`
        const cachedInsights = await knowledgeCache.getOrSet(cacheKey, async () => {
          const { PrismaClient } = await import('@prisma/client')
          const prisma = new PrismaClient()

          const insights = await prisma.aIKnowledge.findMany({
            where: {
              tenantId,
              type: { in: ['improvement', 'pattern'] },
              isActive: true
            },
            orderBy: { createdAt: 'desc' },
            take: 20
          })

          await prisma.$disconnect()
          return insights

        }, {
          ttl: 1800000, // 30 minutes
          tags: ['learning-insights', tenantId],
          priority: 2
        })

        return NextResponse.json({
          success: true,
          insights: cachedInsights
        })

      case 'apply_learning':
        const learningUpdate: LearningUpdate = body.data

        // اعمال یادگیری در سیستم AI
        const { PrismaClient: PrismaClient2 } = await import('@prisma/client')
        const prisma2 = new PrismaClient2()

        await prisma2.aIKnowledge.create({
          data: {
            tenantId,
            type: learningUpdate.knowledgeType,
            title: `یادگیری خودکار سیستم - ${learningUpdate.knowledgeType}`,
            data: JSON.stringify({
              ...learningUpdate.data,
              confidence: learningUpdate.confidence,
              source: learningUpdate.source,
              timestamp: Date.now()
            }),
            language: 'fa',
            priority: learningUpdate.confidence >= 0.8 ? 3 : 2,
            isActive: learningUpdate.confidence >= 0.6
          }
        })

        await prisma2.$disconnect()

        // لاگ یادگیری
        await logAI('AI_CHAT', {
          userId,
          details: {
            tenantId,
            knowledgeType: learningUpdate.knowledgeType,
            confidence: learningUpdate.confidence,
            source: learningUpdate.source
          }
        })

        return NextResponse.json({
          success: true,
          message: 'یادگیری جدید به سیستم اضافه شد.'
        })

      default:
        return NextResponse.json({
          success: false,
          error: 'INVALID_ACTION'
        }, { status: 400 })
    }

  } catch (error: any) {
    console.error('Feedback system error:', error)
    return NextResponse.json({
      success: false,
      error: 'FEEDBACK_SYSTEM_ERROR',
      message: 'خطا در سیستم بازخورد و یادگیری'
    }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'