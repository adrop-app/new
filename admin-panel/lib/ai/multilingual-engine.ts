// lib/ai/multilingual-engine.ts - سیستم پیشرفته پشتیبانی چندزبانه

import { PrismaClient } from '@prisma/client';

export interface Language {
  code: string;
  name: string;
  direction: 'ltr' | 'rtl';
  flag: string;
}

export interface TranslationRequest {
  text: string;
  fromLanguage: string;
  toLanguage: string;
  context?: string;
  priority?: number;
}

export interface TranslationResponse {
  originalText: string;
  translatedText: string;
  confidence: number;
  fromLanguage: string;
  toLanguage: string;
  detectedLanguage?: string;
  alternatives?: string[];
}

export interface LanguageDetectionResult {
  language: string;
  confidence: number;
  alternativeLanguages: Array<{
    language: string;
    confidence: number;
  }>;
}

class MultilingualEngine {
  private prisma: PrismaClient;
  private translationCache: Map<string, TranslationResponse> = new Map();
  private detectionCache: Map<string, LanguageDetectionResult> = new Map();
  
  // زبان‌های پشتیبانی شده
  private supportedLanguages: Language[] = [
    { code: 'fa', name: 'فارسی', direction: 'rtl', flag: '🇮🇷' },
    { code: 'en', name: 'English', direction: 'ltr', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', direction: 'rtl', flag: '🇸🇦' },
    { code: 'tr', name: 'Türkçe', direction: 'ltr', flag: '🇹🇷' },
    { code: 'fr', name: 'Français', direction: 'ltr', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', direction: 'ltr', flag: '🇩🇪' },
    { code: 'es', name: 'Español', direction: 'ltr', flag: '🇪🇸' },
    { code: 'it', name: 'Italiano', direction: 'ltr', flag: '🇮🇹' },
    { code: 'ru', name: 'Русский', direction: 'ltr', flag: '🇷🇺' },
    { code: 'zh', name: '中文', direction: 'ltr', flag: '🇨🇳' },
    { code: 'ja', name: '日本語', direction: 'ltr', flag: '🇯🇵' },
    { code: 'ko', name: '한국어', direction: 'ltr', flag: '🇰🇷' }
  ];

  constructor() {
    this.prisma = new PrismaClient();
  }

  // تشخیص زبان متن
  async detectLanguage(text: string): Promise<LanguageDetectionResult> {
    const cacheKey = `detect_${this.hashText(text)}`;
    
    if (this.detectionCache.has(cacheKey)) {
      return this.detectionCache.get(cacheKey)!;
    }

    try {
      const result = await this.performLanguageDetection(text);
      
      // کش کردن نتیجه
      this.detectionCache.set(cacheKey, result);
      
      // ثبت در دیتابیس
      await this.logLanguageDetection(text, result);
      
      return result;
    } catch (error) {
      console.error('Error detecting language:', error);
      return {
        language: 'fa', // پیش‌فرض فارسی
        confidence: 0.5,
        alternativeLanguages: []
      };
    }
  }

  // ترجمه متن
  async translateText(request: TranslationRequest): Promise<TranslationResponse> {
    const cacheKey = `translate_${request.fromLanguage}_${request.toLanguage}_${this.hashText(request.text)}`;
    
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey)!;
    }

    try {
      // ترجمه متن
      const result = await this.performTranslation(request);
      
      // کش کردن نتیجه
      this.translationCache.set(cacheKey, result);
      
      // ثبت در دیتابیس
      await this.logTranslation(request, result);
      
      return result;
    } catch (error) {
      console.error('Error translating text:', error);
      return {
        originalText: request.text,
        translatedText: request.text, // بازگردانی متن اصلی در صورت خطا
        confidence: 0,
        fromLanguage: request.fromLanguage,
        toLanguage: request.toLanguage
      };
    }
  }

  // ترجمه خودکار بر اساس تشخیص زبان
  async autoTranslate(text: string, targetLanguage: string, context?: string): Promise<TranslationResponse> {
    // تشخیص زبان اصلی
    const detection = await this.detectLanguage(text);
    
    if (detection.language === targetLanguage) {
      return {
        originalText: text,
        translatedText: text,
        confidence: 1,
        fromLanguage: detection.language,
        toLanguage: targetLanguage,
        detectedLanguage: detection.language
      };
    }

    // ترجمه
    return await this.translateText({
      text,
      fromLanguage: detection.language,
      toLanguage: targetLanguage,
      context,
      priority: 1
    });
  }

  // ترجمه محتوای AI Knowledge
  async translateKnowledgeContent(knowledgeId: string, targetLanguage: string): Promise<void> {
    try {
      const knowledge = await this.prisma.aIKnowledge.findUnique({
        where: { id: knowledgeId }
      });

      if (!knowledge) {
        throw new Error('Knowledge not found');
      }

      // ترجمه محتوا
      const titleTranslation = await this.autoTranslate(knowledge.title || '', targetLanguage, 'knowledge_title');
      const contentTranslation = await this.autoTranslate(JSON.stringify(knowledge.data), targetLanguage, 'knowledge_content');

      // ایجاد نسخه ترجمه شده
      await this.prisma.aIKnowledge.create({
        data: {
          title: titleTranslation.translatedText,
          data: JSON.parse(contentTranslation.translatedText),
          language: targetLanguage,
          type: knowledge.type,
          tenantId: knowledge.tenantId,
          priority: knowledge.priority,
          isActive: knowledge.isActive
        }
      });

    } catch (error) {
      console.error('Error translating knowledge content:', error);
      throw error;
    }
  }

  // دریافت زبان‌های پشتیبانی شده
  getSupportedLanguages(): Language[] {
    return this.supportedLanguages;
  }

  // بررسی پشتیبانی زبان
  isLanguageSupported(languageCode: string): boolean {
    return this.supportedLanguages.some(lang => lang.code === languageCode);
  }

  // دریافت اطلاعات زبان
  getLanguageInfo(languageCode: string): Language | null {
    return this.supportedLanguages.find(lang => lang.code === languageCode) || null;
  }

  // تشخیص واقعی زبان (الگوریتم شبیه‌سازی شده)
  private async performLanguageDetection(text: string): Promise<LanguageDetectionResult> {
    // الگوریتم ساده تشخیص زبان بر اساس کاراکترها
    const persianChars = /[\u0600-\u06FF]/g;
    const arabicChars = /[\u0600-\u06FF]/g;
    const englishChars = /[a-zA-Z]/g;
    const chineseChars = /[\u4e00-\u9fff]/g;
    const japaneseChars = /[\u3040-\u309f\u30a0-\u30ff]/g;
    const koreanChars = /[\uac00-\ud7af]/g;
    const russianChars = /[\u0400-\u04FF]/g;

    const textLength = text.length;
    const scores: { [key: string]: number } = {};

    // شمارش کاراکترهای هر زبان
    const persianMatches = (text.match(persianChars) || []).length;
    const englishMatches = (text.match(englishChars) || []).length;
    const chineseMatches = (text.match(chineseChars) || []).length;
    const japaneseMatches = (text.match(japaneseChars) || []).length;
    const koreanMatches = (text.match(koreanChars) || []).length;
    const russianMatches = (text.match(russianChars) || []).length;

    // محاسبه امتیاز هر زبان
    scores['fa'] = persianMatches / textLength;
    scores['en'] = englishMatches / textLength;
    scores['zh'] = chineseMatches / textLength;
    scores['ja'] = japaneseMatches / textLength;
    scores['ko'] = koreanMatches / textLength;
    scores['ru'] = russianMatches / textLength;

    // بررسی کلمات کلیدی
    const keywords = {
      fa: ['است', 'که', 'در', 'به', 'از', 'با', 'این', 'آن', 'برای', 'تا'],
      en: ['the', 'and', 'of', 'to', 'a', 'in', 'for', 'is', 'on', 'that'],
      ar: ['في', 'من', 'إلى', 'على', 'أن', 'هذا', 'التي', 'مع', 'كان', 'هو']
    };

    Object.entries(keywords).forEach(([lang, words]) => {
      const wordCount = words.filter(word => 
        text.toLowerCase().includes(word)
      ).length;
      scores[lang] += wordCount * 0.1;
    });

    // یافتن بهترین زبان
    const sortedScores = Object.entries(scores)
      .sort(([,a], [,b]) => b - a)
      .filter(([,score]) => score > 0);

    if (sortedScores.length === 0) {
      return {
        language: 'fa',
        confidence: 0.5,
        alternativeLanguages: []
      };
    }

    const [detectedLanguage, confidence] = sortedScores[0];
    const alternatives = sortedScores.slice(1, 3).map(([lang, score]) => ({
      language: lang,
      confidence: score
    }));

    return {
      language: detectedLanguage,
      confidence: Math.min(confidence, 0.95),
      alternativeLanguages: alternatives
    };
  }

  // ترجمه واقعی (الگوریتم شبیه‌سازی شده)
  private async performTranslation(request: TranslationRequest): Promise<TranslationResponse> {
    // دیکشنری ساده برای ترجمه
    const translations: { [key: string]: { [key: string]: string } } = {
      'fa_en': {
        'سلام': 'Hello',
        'خوش آمدید': 'Welcome',
        'غذا': 'Food',
        'منو': 'Menu',
        'سفارش': 'Order',
        'قیمت': 'Price',
        'تومان': 'Toman',
        'ریال': 'Rial',
        'پیتزا': 'Pizza',
        'برگر': 'Burger',
        'نوشیدنی': 'Drink',
        'آب': 'Water',
        'چای': 'Tea',
        'قهوه': 'Coffee'
      },
      'en_fa': {
        'Hello': 'سلام',
        'Welcome': 'خوش آمدید',
        'Food': 'غذا',
        'Menu': 'منو',
        'Order': 'سفارش',
        'Price': 'قیمت',
        'Pizza': 'پیتزا',
        'Burger': 'برگر',
        'Drink': 'نوشیدنی',
        'Water': 'آب',
        'Tea': 'چای',
        'Coffee': 'قهوه'
      }
    };

    const translationKey = `${request.fromLanguage}_${request.toLanguage}`;
    const dictionary = translations[translationKey] || {};

    let translatedText = request.text;
    let confidence = 0.3; // پایه اعتماد
    let matchCount = 0;

    // ترجمه کلمه به کلمه
    Object.entries(dictionary).forEach(([original, translated]) => {
      if (translatedText.includes(original)) {
        translatedText = translatedText.replace(new RegExp(original, 'gi'), translated);
        matchCount++;
      }
    });

    // محاسبه اعتماد بر اساس تعداد کلمات ترجمه شده
    const words = request.text.split(/\s+/).length;
    confidence = Math.min(0.95, 0.3 + (matchCount / words) * 0.6);

    // اگر ترجمه‌ای انجام نشد، متن اصلی برگردانده می‌شود
    if (matchCount === 0) {
      translatedText = request.text;
      confidence = 0.1;
    }

    return {
      originalText: request.text,
      translatedText,
      confidence,
      fromLanguage: request.fromLanguage,
      toLanguage: request.toLanguage,
      alternatives: matchCount > 0 ? [request.text] : []
    };
  }

  // ثبت تشخیص زبان
  private async logLanguageDetection(text: string, result: LanguageDetectionResult): Promise<void> {
    try {
      await this.prisma.aIKnowledge.create({
        data: {
          title: `Language Detection: ${result.language}`,
          data: { content: text.substring(0, 500) },
          language: result.language,
          type: 'LANGUAGE_DETECTION',
          tenantId: 'system',
          priority: 1,
          isActive: true
        }
      });
    } catch (error) {
      console.error('Error logging language detection:', error);
    }
  }

  // ثبت ترجمه
  private async logTranslation(request: TranslationRequest, result: TranslationResponse): Promise<void> {
    try {
      await this.prisma.aIKnowledge.create({
        data: {
          title: `Translation: ${request.fromLanguage} → ${request.toLanguage}`,
          data: { 
            original: request.text,
            translated: result.translatedText
          },
          language: request.toLanguage,
          type: 'TRANSLATION',
          tenantId: 'system',
          priority: 1,
          isActive: true
        }
      });
    } catch (error) {
      console.error('Error logging translation:', error);
    }
  }

  // هش کردن متن
  private hashText(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  // پاک کردن کش
  clearCache(): void {
    this.translationCache.clear();
    this.detectionCache.clear();
  }

  // آمار ترجمه
  async getTranslationStats(tenantId: string = 'system'): Promise<any> {
    try {
      const stats = await this.prisma.aIKnowledge.groupBy({
        by: ['language'],
        where: {
          tenantId,
          type: { in: ['TRANSLATION', 'LANGUAGE_DETECTION'] }
        },
        _count: {
          id: true
        }
      });

      return {
        translationsByLanguage: stats,
        totalTranslations: stats.reduce((sum, stat) => sum + stat._count.id, 0),
        supportedLanguages: this.supportedLanguages.length,
        cacheSize: this.translationCache.size + this.detectionCache.size
      };
    } catch (error) {
      console.error('Error getting translation stats:', error);
      return null;
    }
  }
}

// Singleton instance
let multilingualEngineInstance: MultilingualEngine | null = null;

export function getMultilingualEngine(): MultilingualEngine {
  if (!multilingualEngineInstance) {
    multilingualEngineInstance = new MultilingualEngine();
  }
  return multilingualEngineInstance;
}

export default MultilingualEngine;