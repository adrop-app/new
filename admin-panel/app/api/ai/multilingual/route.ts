// app/api/ai/multilingual/route.ts - API سیستم چندزبانه

import { NextRequest, NextResponse } from 'next/server'
import { getMultilingualEngine } from '@/lib/ai/multilingual-engine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      action, 
      text, 
      fromLanguage, 
      toLanguage, 
      context, 
      knowledgeId,
      tenantId = 'self'
    } = body

    const multilingualEngine = getMultilingualEngine()

    switch (action) {
      case 'detect':
        // تشخیص زبان
        if (!text) {
          return NextResponse.json(
            { error: 'Text is required for language detection' },
            { status: 400 }
          )
        }

        const detection = await multilingualEngine.detectLanguage(text)
        
        return NextResponse.json({
          success: true,
          data: {
            detection,
            supportedLanguages: multilingualEngine.getSupportedLanguages()
          }
        })

      case 'translate':
        // ترجمه متن
        if (!text || !fromLanguage || !toLanguage) {
          return NextResponse.json(
            { error: 'Text, fromLanguage, and toLanguage are required' },
            { status: 400 }
          )
        }

        const translation = await multilingualEngine.translateText({
          text,
          fromLanguage,
          toLanguage,
          context,
          priority: 1
        })

        return NextResponse.json({
          success: true,
          data: translation
        })

      case 'auto-translate':
        // ترجمه خودکار با تشخیص زبان
        if (!text || !toLanguage) {
          return NextResponse.json(
            { error: 'Text and toLanguage are required' },
            { status: 400 }
          )
        }

        const autoTranslation = await multilingualEngine.autoTranslate(
          text, 
          toLanguage, 
          context
        )

        return NextResponse.json({
          success: true,
          data: autoTranslation
        })

      case 'translate-knowledge':
        // ترجمه محتوای دانش
        if (!knowledgeId || !toLanguage) {
          return NextResponse.json(
            { error: 'KnowledgeId and toLanguage are required' },
            { status: 400 }
          )
        }

        await multilingualEngine.translateKnowledgeContent(knowledgeId, toLanguage)

        return NextResponse.json({
          success: true,
          message: 'Knowledge content translated successfully'
        })

      case 'languages':
        // دریافت زبان‌های پشتیبانی شده
        return NextResponse.json({
          success: true,
          data: {
            languages: multilingualEngine.getSupportedLanguages(),
            total: multilingualEngine.getSupportedLanguages().length
          }
        })

      case 'stats':
        // آمار ترجمه
        const stats = await multilingualEngine.getTranslationStats(tenantId)
        
        return NextResponse.json({
          success: true,
          data: stats
        })

      case 'batch-translate':
        // ترجمه دسته‌ای
        const { texts, targetLanguages } = body
        
        if (!texts || !Array.isArray(texts) || !targetLanguages || !Array.isArray(targetLanguages)) {
          return NextResponse.json(
            { error: 'Texts and targetLanguages arrays are required' },
            { status: 400 }
          )
        }

        const batchResults: Array<{
          originalText: string;
          targetLanguage: string;
          translation?: any;
          error?: string;
          success: boolean;
        }> = []
        
        for (const textItem of texts) {
          for (const targetLang of targetLanguages) {
            try {
              const result = await multilingualEngine.autoTranslate(
                textItem.text, 
                targetLang,
                textItem.context
              )
              
              batchResults.push({
                originalText: textItem.text,
                targetLanguage: targetLang,
                translation: result,
                success: true
              })
            } catch (error) {
              batchResults.push({
                originalText: textItem.text,
                targetLanguage: targetLang,
                error: error instanceof Error ? error.message : 'Translation failed',
                success: false
              })
            }
          }
        }

        return NextResponse.json({
          success: true,
          data: {
            results: batchResults,
            total: batchResults.length,
            successful: batchResults.filter(r => r.success).length,
            failed: batchResults.filter(r => !r.success).length
          }
        })

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: detect, translate, auto-translate, translate-knowledge, languages, stats, batch-translate' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('Multilingual API error:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const tenantId = searchParams.get('tenantId') || 'self'

    const multilingualEngine = getMultilingualEngine()

    switch (action) {
      case 'languages':
        return NextResponse.json({
          success: true,
          data: {
            languages: multilingualEngine.getSupportedLanguages(),
            total: multilingualEngine.getSupportedLanguages().length
          }
        })

      case 'stats':
        const stats = await multilingualEngine.getTranslationStats(tenantId)
        
        return NextResponse.json({
          success: true,
          data: stats
        })

      default:
        return NextResponse.json({
          success: true,
          data: {
            supportedActions: [
              'detect', 
              'translate', 
              'auto-translate', 
              'translate-knowledge', 
              'languages', 
              'stats', 
              'batch-translate'
            ],
            endpoints: {
              POST: '/api/ai/multilingual',
              GET: '/api/ai/multilingual?action=languages|stats'
            }
          }
        })
    }

  } catch (error) {
    console.error('Multilingual API GET error:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}