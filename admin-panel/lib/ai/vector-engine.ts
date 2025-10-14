// lib/ai/vector-engine.ts - سیستم پیشرفته جستجوی برداری و RAG

import { PrismaClient } from '@prisma/client';

export interface VectorIndexConfig {
  embeddingDimension: number;
  chunkSize: number;
  overlapSize: number;
  similarityThreshold: number;
}

export interface VectorDocument {
  id: string;
  content: string;
  embedding: number[];
  metadata: {
    type: string;
    language: string;
    priority: number;
    tenantId: string;
    category?: string;
    lastUpdated: Date;
  };
}

export interface SearchResult {
  document: VectorDocument;
  similarity: number;
  relevanceScore: number;
}

class VectorEngine {
  private config: VectorIndexConfig;
  private prisma: PrismaClient;
  private vectorStore: Map<string, VectorDocument[]> = new Map();
  private cache: Map<string, SearchResult[]> = new Map();

  constructor(config: VectorIndexConfig) {
    this.config = config;
    this.prisma = new PrismaClient();
  }

  // تبدیل متن به embedding با استفاده از مدل محلی
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      // شبیه‌سازی تولید embedding (در واقعیت از مدل AI استفاده می‌شود)
      const normalized = text.toLowerCase().replace(/[^\w\s]/g, '');
      const words = normalized.split(/\s+/).filter(Boolean);
      
      // ایجاد embedding ساده بر اساس کلمات (برای نمونه)
      const embedding = new Array(this.config.embeddingDimension).fill(0);
      
      words.forEach((word, index) => {
        const wordHash = this.simpleHash(word);
        const position = wordHash % this.config.embeddingDimension;
        embedding[position] += 1 / (index + 1); // وزن کمتر برای کلمات بعدی
      });

      // نرمال‌سازی وکتور
      const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
      return magnitude > 0 ? embedding.map(val => val / magnitude) : embedding;
      
    } catch (error) {
      console.error('Error generating embedding:', error);
      return new Array(this.config.embeddingDimension).fill(0);
    }
  }

  // تابع hash ساده
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // تبدیل به 32bit integer
    }
    return Math.abs(hash);
  }

  // محاسبه شباهت cosine بین دو وکتور
  private cosineSimilarity(vec1: number[], vec2: number[]): number {
    if (vec1.length !== vec2.length) return 0;
    
    const dotProduct = vec1.reduce((sum, a, i) => sum + a * vec2[i], 0);
    const magnitude1 = Math.sqrt(vec1.reduce((sum, a) => sum + a * a, 0));
    const magnitude2 = Math.sqrt(vec2.reduce((sum, a) => sum + a * a, 0));
    
    if (magnitude1 === 0 || magnitude2 === 0) return 0;
    return dotProduct / (magnitude1 * magnitude2);
  }

  // تقسیم متن بلند به چندین chunk
  private chunkText(text: string, metadata: any): VectorDocument[] {
    const chunks: VectorDocument[] = [];
    const words = text.split(/\s+/);
    
    for (let i = 0; i < words.length; i += this.config.chunkSize - this.config.overlapSize) {
      const chunk = words.slice(i, i + this.config.chunkSize).join(' ');
      if (chunk.trim().length > 0) {
        chunks.push({
          id: `${metadata.id}_chunk_${chunks.length}`,
          content: chunk,
          embedding: [], // خواهد شد بعداً پر شود
          metadata: {
            ...metadata,
            chunkIndex: chunks.length,
            totalChunks: Math.ceil(words.length / (this.config.chunkSize - this.config.overlapSize))
          }
        });
      }
    }
    
    return chunks;
  }

  // ایندکس کردن دانش جدید
  async indexKnowledge(knowledgeItem: any): Promise<void> {
    try {
      const textContent = typeof knowledgeItem.data === 'string' 
        ? knowledgeItem.data 
        : JSON.stringify(knowledgeItem.data);
      
      const fullText = `${knowledgeItem.title || ''} ${textContent}`.trim();
      
      const metadata = {
        id: knowledgeItem.id,
        type: knowledgeItem.type,
        language: knowledgeItem.language,
        priority: knowledgeItem.priority,
        tenantId: knowledgeItem.tenantId,
        category: knowledgeItem.type,
        lastUpdated: new Date(knowledgeItem.updatedAt)
      };

      // تقسیم به chunks
      const chunks = this.chunkText(fullText, metadata);
      
      // تولید embedding برای هر chunk
      for (const chunk of chunks) {
        chunk.embedding = await this.generateEmbedding(chunk.content);
      }

      // ذخیره در vector store
      const key = `${knowledgeItem.tenantId}_${knowledgeItem.language}`;
      if (!this.vectorStore.has(key)) {
        this.vectorStore.set(key, []);
      }
      
      // حذف chunks قدیمی از همین item
      const existingChunks = this.vectorStore.get(key)!;
      const filteredChunks = existingChunks.filter(doc => 
        !(doc.metadata as any).knowledgeId || (doc.metadata as any).knowledgeId !== knowledgeItem.id
      );
      
      // اضافه کردن chunks جدید
      filteredChunks.push(...chunks);
      this.vectorStore.set(key, filteredChunks);

      // پاک کردن کش مربوطه
      this.clearCacheForTenant(knowledgeItem.tenantId);
      
      console.log(`Indexed knowledge: ${knowledgeItem.id} with ${chunks.length} chunks`);
      
    } catch (error) {
      console.error('Error indexing knowledge:', error);
    }
  }

  // جستجوی هوشمند در دانش
  async semanticSearch(
    query: string, 
    tenantId: string = 'self', 
    language: string = 'fa',
    limit: number = 5
  ): Promise<SearchResult[]> {
    try {
      // بررسی کش
      const cacheKey = `${tenantId}_${language}_${query.toLowerCase()}_${limit}`;
      if (this.cache.has(cacheKey)) {
        console.log('Cache hit for query:', query);
        return this.cache.get(cacheKey)!;
      }

      // تولید embedding برای query
      const queryEmbedding = await this.generateEmbedding(query);
      
      // دریافت chunks مربوطه
      const key = `${tenantId}_${language}`;
      const chunks = this.vectorStore.get(key) || [];
      
      if (chunks.length === 0) {
        console.log('No indexed content found for tenant:', tenantId);
        return [];
      }

      // محاسبه شباهت و امتیازدهی
      const results: SearchResult[] = [];
      
      for (const chunk of chunks) {
        const similarity = this.cosineSimilarity(queryEmbedding, chunk.embedding);
        
        if (similarity >= this.config.similarityThreshold) {
          // محاسبه امتیاز نهایی (شباهت + اولویت + تاریخ)
          const recencyFactor = this.calculateRecencyFactor(chunk.metadata.lastUpdated);
          const priorityFactor = chunk.metadata.priority / 10;
          
          const relevanceScore = (similarity * 0.7) + (priorityFactor * 0.2) + (recencyFactor * 0.1);
          
          results.push({
            document: chunk,
            similarity,
            relevanceScore
          });
        }
      }

      // مرتب‌سازی بر اساس امتیاز نهایی
      results.sort((a, b) => b.relevanceScore - a.relevanceScore);
      
      // محدود کردن نتایج
      const limitedResults = results.slice(0, limit);
      
      // ذخیره در کش
      this.cache.set(cacheKey, limitedResults);
      
      console.log(`Semantic search completed: ${limitedResults.length} results for "${query}"`);
      return limitedResults;
      
    } catch (error) {
      console.error('Error in semantic search:', error);
      return [];
    }
  }

  // محاسبه فاکتور تازگی محتوا
  private calculateRecencyFactor(lastUpdated: Date): number {
    const now = new Date();
    const daysDiff = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
    
    // محتوای جدیدتر امتیاز بیشتری دارد
    if (daysDiff < 1) return 1.0;
    if (daysDiff < 7) return 0.8;
    if (daysDiff < 30) return 0.6;
    if (daysDiff < 90) return 0.4;
    return 0.2;
  }

  // بازسازی کامل ایندکس برای tenant
  async rebuildIndex(tenantId: string = 'self'): Promise<void> {
    try {
      console.log('Rebuilding vector index for tenant:', tenantId);
      
      // دریافت تمام دانش از دیتابیس
      const knowledgeItems = await this.prisma.aIKnowledge.findMany({
        where: {
          tenantId,
          isActive: true
        },
        orderBy: [
          { priority: 'desc' },
          { updatedAt: 'desc' }
        ]
      });

      // پاک کردن ایندکس قدیمی
      this.clearIndexForTenant(tenantId);
      
      // ایندکس مجدد
      for (const item of knowledgeItems) {
        await this.indexKnowledge(item);
      }
      
      console.log(`Index rebuilt: ${knowledgeItems.length} items indexed for tenant ${tenantId}`);
      
    } catch (error) {
      console.error('Error rebuilding index:', error);
    }
  }

  // پاک کردن کش مربوط به tenant
  private clearCacheForTenant(tenantId: string): void {
    const keysToDelete = Array.from(this.cache.keys()).filter(key => 
      key.startsWith(`${tenantId}_`)
    );
    keysToDelete.forEach(key => this.cache.delete(key));
  }

  // پاک کردن ایندکس مربوط به tenant
  private clearIndexForTenant(tenantId: string): void {
    const keysToDelete = Array.from(this.vectorStore.keys()).filter(key => 
      key.startsWith(`${tenantId}_`)
    );
    keysToDelete.forEach(key => this.vectorStore.delete(key));
  }

  // آمار ایندکس
  getIndexStats(tenantId: string = 'self'): any {
    const keys = Array.from(this.vectorStore.keys()).filter(key => 
      key.startsWith(`${tenantId}_`)
    );
    
    let totalChunks = 0;
    const languageStats: Record<string, number> = {};
    
    keys.forEach(key => {
      const chunks = this.vectorStore.get(key) || [];
      totalChunks += chunks.length;
      
      const language = key.split('_')[1];
      languageStats[language] = (languageStats[language] || 0) + chunks.length;
    });
    
    return {
      totalChunks,
      languages: Object.keys(languageStats),
      languageStats,
      cacheSize: this.cache.size,
      lastUpdated: new Date().toISOString()
    };
  }

  // پاکسازی منظم کش
  clearExpiredCache(): void {
    // در یک پیاده‌سازی واقعی، اینجا باید کش منقضی شده را پاک کنیم
    if (this.cache.size > 1000) {
      console.log('Clearing cache due to size limit');
      this.cache.clear();
    }
  }
}

// نمونه singleton
let vectorEngine: VectorEngine | null = null;

export function getVectorEngine(): VectorEngine {
  if (!vectorEngine) {
    vectorEngine = new VectorEngine({
      embeddingDimension: 128, // ابعاد embedding
      chunkSize: 100, // تعداد کلمات در هر chunk
      overlapSize: 20, // تعداد کلمات overlap
      similarityThreshold: 0.1 // حداقل شباهت برای نمایش نتیجه
    });
  }
  return vectorEngine;
}

export { VectorEngine };