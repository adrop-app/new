import { NextRequest, NextResponse } from 'next/server'
import { buildRagFilter, sanitizeAnswer, allowedActions } from '@/lib/ai/policy'
import { getAiContext } from '@/lib/ai/auth-context'
import { getMenuForChannel } from '@/lib/ai/safe-facts'
import { embedTexts, generateWithLLM } from '@/lib/ai/embeddings'
import { searchVectors } from '@/lib/ai/vector-store'
import { logAI } from '@/lib/ai/logger'
import { getVectorEngine } from '@/lib/ai/vector-engine'
import { aiResponseCache, knowledgeCache, userContextCache } from '@/lib/ai/smart-cache'
import { getMultilingualEngine } from '@/lib/ai/multilingual-engine'
import { getSimpleAI } from '@/lib/ai/simple-ai-engine'

// تابع دریافت دانش مرکزی AI با سیستم Vector پیشرفته
async function getCentralizedKnowledge(tenantId: string = 'self', query: string, language: string = 'fa') {
  try {
    // استفاده از سیستم Vector جدید
    const vectorEngine = getVectorEngine();
    const vectorResults = await vectorEngine.semanticSearch(query, tenantId, language, 8);
    
    if (vectorResults.length > 0) {
      console.log(`Vector search found ${vectorResults.length} relevant results`);
      return vectorResults.map(result => ({
        id: `vector_${Date.now()}`,
        type: result.document.metadata.type,
        title: `Vector Match (${Math.round(result.similarity * 100)}%)`,
        data: result.document.content,
        language: result.document.metadata.language,
        priority: result.document.metadata.priority,
        relevanceScore: result.relevanceScore
      }));
    }

    // اگر Vector search نتیجه نداد، از روش قدیمی استفاده کن
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const relevantKnowledge = await prisma.aIKnowledge.findMany({
      where: {
        tenantId,
        isActive: true,
        language,
        OR: [
          {
            title: {
              contains: query
            }
          },
          {
            data: {
              string_contains: query
            }
          }
        ]
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ],
      take: 5
    });

    await prisma.$disconnect();
    return relevantKnowledge;
  } catch (error) {
    console.error('Error fetching centralized knowledge:', error);
    return [];
  }
}

// تابع دریافت تنظیمات AI با کش هوشمند
async function getAISettings(tenantId: string = 'self') {
  const cacheKey = `ai_settings_${tenantId}`;
  
  return await knowledgeCache.getOrSet(cacheKey, async () => {
    try {
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();

      const settings = await prisma.aISettings.findUnique({
        where: { id: 'ai_system' }
      });

      await prisma.$disconnect();
      return settings;
    } catch (error) {
      console.error('Error fetching AI settings:', error);
      return null;
    }
  }, {
    ttl: 300000, // 5 minutes
    tags: ['ai-settings', tenantId],
    priority: 3
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const role = body?.role ?? 'admin'
    const message = body?.message ?? ''
    const responseLanguage = (body?.responseLanguage || 'fa-IR').toLowerCase()
    
    // سیستم چندزبانه
    const multilingualEngine = getMultilingualEngine()
    
    // تشخیص زبان پیام ورودی
    const languageDetection = await multilingualEngine.detectLanguage(message)
    const userName = body?.userName || 'کاربر'
    const userPhone = body?.userPhone
    const userEmail = body?.userEmail
    const sessionId = body?.sessionId || `session_${Date.now()}`
    
    // Use channel from request body if provided, otherwise use context
    const requestChannel = body?.channel
    const ctx = await getAiContext(req, role)
    const channel = requestChannel || ctx.channel
    const tenantId = ctx.tenantId

    // ساخت کلید کش برای پاسخ
    const normalizedMessage = message.toLowerCase().trim();
    const responseCacheKey = `ai_response_${tenantId}_${Buffer.from(normalizedMessage).toString('base64').slice(0, 20)}_${responseLanguage}`;
    
    // بررسی کش برای پاسخ‌های تکراری
    const cachedResponse = await aiResponseCache.getOrSet(responseCacheKey, async () => {
      
      // دریافت تنظیمات AI
      const aiSettings = await getAISettings(tenantId)
      
      // بررسی فعال بودن سیستم AI
      if (aiSettings && !aiSettings.isEnabled) {
        return {
          answer: aiSettings.fallbackMessage || 'سیستم هوش مصنوعی در حال حاضر غیرفعال است.',
          actions: [],
          rows: [],
          usage: { tokens: 0 },
          meta: { type: 'disabled' },
          cached: false
        }
      }

      // دریافت دانش مرکزی
      const centralKnowledge = await getCentralizedKnowledge(
        tenantId, 
        message, 
        aiSettings?.defaultLanguage || 'fa'
      );

      // Build RAG filter
      const ragFilter = buildRagFilter(channel, tenantId)

      // RAG: embed query and retrieve top chunks
      const [qv] = await embedTexts([message])
      const top = await searchVectors(tenantId || 'self', qv, 5)
      const context = top.map(t => {
        const s = typeof t.content === 'string' ? t.content : JSON.stringify(t.content)
        return `- ${s.length > 200 ? s.slice(0, 200) + '…' : s}`
      }).join('\n')

      // ساخت context از دانش مرکزی
      const knowledgeContext = centralKnowledge.map(item => {
        const content = typeof item.data === 'object' 
          ? JSON.stringify(item.data) 
          : item.data;
        const title = item.title ? `${item.title}: ` : '';
        return `- ${title}${content}`;
      }).join('\n');

      // Fetch menu items with categories
      let menuRows: any[] = []
      let menuContext = ''
      
      try {
        // Use the API endpoint to get full menu with categories
        const menuResponse = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/menu/items?isAvailable=true&limit=20`);
        const menuResult = await menuResponse.json();
        
        if (menuResult.success && menuResult.data && menuResult.data.length > 0) {
          menuRows = menuResult.data;
          
          // Create menu context for LLM
          const availableItems = menuRows.filter(item => item.isAvailable);
          menuContext = `منوی رستوران:\n${availableItems.map(item => 
            `- ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان${item.isSpecial ? ' ⭐' : ''}`
          ).join('\n')}`;
        } else {
          // Fallback to old method
          menuRows = await getMenuForChannel(channel);
          if (menuRows.length > 0) {
            const availableItems = menuRows.filter(item => item.isAvailable);
            menuContext = `منوی رستوران:\n${availableItems.map(item => 
              `- ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان`
            ).join('\n')}`;
          }
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        // Fallback to old method
        try {
          menuRows = await getMenuForChannel(channel);
          if (menuRows.length > 0) {
            const availableItems = menuRows.filter(item => item.isAvailable);
            menuContext = `منوی رستوران:\n${availableItems.map(item => 
              `- ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان`
            ).join('\n')}`;
          }
        } catch (fallbackError) {
          console.error('Fallback menu fetch failed:', fallbackError);
          menuRows = [];
        }
      }

      // Smart answer generator for specific questions (only use database info)
      const getSmartResponse = (userMessage: string, menuItems: any[]) => {
        const msg = userMessage.toLowerCase().trim()

        // Only handle menu-based queries with actual database data
        if (msg.includes('ارزان') || msg.includes('کم قیمت') || msg.includes('اقتصادی')) {
          const cheapest = menuItems.filter(item => item.isAvailable).sort((a, b) => a.price - b.price).slice(0, 3)
          if (cheapest.length > 0) {
            return `ارزان‌ترین گزینه‌ها:
${cheapest.map((item, i) => `${i + 1}. ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان`).join('\n')}`
          }
        }

        if (msg.includes('بهترین') || msg.includes('گران') || msg.includes('لوکس')) {
          const expensive = menuItems.filter(item => item.isAvailable).sort((a, b) => b.price - a.price).slice(0, 3)
          if (expensive.length > 0) {
            return `بهترین گزینه‌ها:
${expensive.map((item, i) => `${i + 1}. ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان`).join('\n')}`
          }
        }

        if (msg.includes('محبوب') || msg.includes('مشهور')) {
          const popular = menuItems.filter(item => item.sold > 0).sort((a, b) => b.sold - a.sold).slice(0, 3)
          if (popular.length > 0) {
            return `محبوب‌ترین غذاها:
${popular.map((item, i) => `${i + 1}. ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان (${item.sold} سفارش)`).join('\n')}`
          }
        }

        if (msg.includes('منو') || msg.includes('غذا') || msg.includes('چی دار') || msg.includes('چه غذا')) {
          if (menuItems.length > 0) {
            return `منوی موجود:
${menuItems.slice(0, 8).map((item, i) => `${i + 1}. ${item.name}: ${item.price.toLocaleString('fa-IR')} تومان`).join('\n')}`
          }
        }

        // For ingredients, check specific items
        if (msg.includes('مواد') || msg.includes('ترکیب')) {
          for (const item of menuItems) {
            if (msg.includes(item.name.toLowerCase())) {
              return `ترکیبات ${item.name}:
${item.ingredients ? `مواد: ${item.ingredients}` : ''}
${item.description ? `توضیحات: ${item.description}` : ''}
${item.allergens ? `آلرژن‌ها: ${item.allergens}` : ''}`
            }
          }
        }

        // Let AI handle all other queries using RAG context
        return null
      }

      // Check for smart response first
      const smartAnswer = getSmartResponse(message, menuRows)
      
      if (smartAnswer) {
        return {
          answer: smartAnswer,
          actions: channel !== 'customer' ? ['show_report'] : ['create_order'],
          rows: menuRows.slice(0, 5),
          usage: { tokens: 50 },
          meta: { type: 'smart_response' },
          cached: false
        }
      }

      // If no smart response, use AI generation with RAG context
      
      // ساخت system prompt بر اساس تنظیمات AI
      const baseSystemPrompt = aiSettings?.systemPrompt || 'شما دستیار هوشمند رستوران هستید.'
      const responseStyle = aiSettings?.responseStyle || 'friendly'
      const useEmoji = aiSettings?.useEmoji ?? true
      const responseLength = aiSettings?.responseLength || 'medium'
      
      const styleMap: { [key: string]: string } = {
        'friendly': 'دوستانه و گرم',
        'formal': 'رسمی و محترمانه', 
        'casual': 'راحت و غیررسمی'
      };

      const lengthMap: { [key: string]: string } = {
        'short': 'کوتاه و مختصر',
        'medium': 'متوسط و کافی',
        'long': 'کامل و مفصل'
      };

      const system = channel !== 'customer'
        ? `${baseSystemPrompt} شما دستیار مدیریتی رستوران هستید. پاسخ ${lengthMap[responseLength]} و ${styleMap[responseStyle]} بدهید. از اطلاعات موجود در context استفاده کنید.${useEmoji ? ' در صورت مناسب بودن از ایموجی استفاده کنید.' : ''}`
        : `${baseSystemPrompt} ${userName ? `مشتری: ${userName}` : ''}

قوانین مهم:
- سبک پاسخ: ${styleMap[responseStyle]}
- طول پاسخ: ${lengthMap[responseLength]}
- ${useEmoji ? 'از ایموجی مناسب استفاده کنید' : 'از ایموجی استفاده نکنید'}
- فقط به سوال مطرح شده پاسخ دهید  
- از اطلاعات موجود در context و منو استفاده کنید
- برای اطلاعات رستوران، ساعت کاری، آدرس از دانش مرکزی استفاده کنید
- اگر اطلاعاتی ندارید، صادقانه بگویید${aiSettings?.enableOrdering ? '\n- در صورت درخواست سفارش، راهنمایی کنید' : ''}${aiSettings?.enableReservation ? '\n- در صورت درخواست رزرو، راهنمایی کنید' : ''}

${menuContext}`

      const prompt = `${system}

${knowledgeContext ? `دانش مرکزی رستوران:\n${knowledgeContext}\n` : ''}

${context ? `اطلاعات تکمیلی از پایگاه داده:\n${context}\n` : ''}

سوال مشتری: "${message}"

دستورالعمل: بر اساس دانش مرکزی و اطلاعات موجود، پاسخ مناسب و ${lengthMap[responseLength]} بدهید. اگر اطلاعاتی ندارید، به طور مودبانه بگویید که آن اطلاعات را ندارید.

پاسخ:`

      console.log('AI Prompt:', prompt)
      
      // استفاده از Simple AI Engine به عنوان fallback
      const simpleAI = getSimpleAI();
      let generated: string | null = null;
      
      try {
        // ابتدا سعی کن از LLM استفاده کنی
        generated = await generateWithLLM(prompt);
      } catch (error) {
        console.error('LLM generation failed:', error);
      }
      
      // اگر LLM کار نکرد، از Simple AI استفاده کن
      if (!generated) {
        generated = simpleAI.generateResponse(message, {
          knowledgeItems: centralKnowledge,
          menuItems: menuRows,
          settings: aiSettings
        });
      }
      
      console.log('AI Generated:', generated)
      
      const answer = generated || `بابت عدم پاسخ عذرخواهی می‌کنم. ${userName ? `${userName} عزیز،` : ''} لطفاً سوال خود را واضح‌تر مطرح کنید یا با پشتیبانی تماس بگیرید.`

      // بررسی نیاز به ترجمه پاسخ
      let finalAnswer = answer;
      const targetLanguageCode = responseLanguage.split('-')[0]; // fa-IR -> fa
      
      if (languageDetection.language !== targetLanguageCode && multilingualEngine.isLanguageSupported(targetLanguageCode)) {
        try {
          const translation = await multilingualEngine.translateText({
            text: answer,
            fromLanguage: languageDetection.language,
            toLanguage: targetLanguageCode,
            context: 'restaurant_chat',
            priority: 1
          });
          
          if (translation.confidence > 0.3) {
            finalAnswer = translation.translatedText;
          }
        } catch (error) {
          console.error('Translation error:', error);
          // در صورت خطا، از پاسخ اصلی استفاده می‌کنیم
        }
      }

      return {
        answer: sanitizeAnswer(channel, finalAnswer),
        actions: allowedActions(channel).slice(0, 3),
        rows: menuRows.slice(0, 10),
        usage: { tokens: 128 },
        meta: { 
          ragFilter, 
          retrieved: top.length,
          detectedLanguage: languageDetection.language,
          responseLanguage: targetLanguageCode,
          translated: finalAnswer !== answer
        },
        cached: false
      }

    }, {
      ttl: 1800000, // 30 minutes for AI responses
      tags: ['ai-response', tenantId, channel],
      priority: 2
    });

    // اضافه کردن علامت کش
    const result = { ...cachedResponse, cached: true };

    // Log the conversation
    await logAI('AI_CHAT', { 
      userId: ctx.userId, 
      details: { 
        tenantId, 
        channel, 
        message, 
        answer: result.answer, 
        actions: result.actions, 
        usage: result.usage, 
        sessionId, 
        userName, 
        userPhone, 
        userEmail,
        fromCache: result.cached
      }
    })
    
    return NextResponse.json(result)

  } catch (e: any) {
    console.error('AI Chat Error:', e)
    return NextResponse.json({ error: 'AI_CHAT_FAILED' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
