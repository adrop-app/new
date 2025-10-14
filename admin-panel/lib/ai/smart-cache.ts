// lib/ai/smart-cache.ts - سیستم کش پیشرفته و هوشمند

interface CacheEntry<T> {
  data: T;
  createdAt: Date;
  lastAccessed: Date;
  accessCount: number;
  expiresAt: Date;
  tags: string[];
  priority: number;
}

interface CacheConfig {
  maxSize: number;
  defaultTTL: number; // Time To Live in milliseconds
  cleanupInterval: number;
  compressionThreshold: number;
}

interface CacheStats {
  size: number;
  hits: number;
  misses: number;
  hitRate: number;
  memoryUsage: number;
  oldestEntry: Date | null;
  newestEntry: Date | null;
}

class SmartCache<T = any> {
  private cache = new Map<string, CacheEntry<T>>();
  private stats = { hits: 0, misses: 0 };
  private config: CacheConfig;
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      maxSize: config.maxSize || 1000,
      defaultTTL: config.defaultTTL || 3600000, // 1 hour
      cleanupInterval: config.cleanupInterval || 300000, // 5 minutes
      compressionThreshold: config.compressionThreshold || 1024 // 1KB
    };

    this.startCleanupTimer();
  }

  // ذخیره در کش
  set(
    key: string, 
    data: T, 
    options: {
      ttl?: number;
      tags?: string[];
      priority?: number;
    } = {}
  ): void {
    try {
      const now = new Date();
      const ttl = options.ttl || this.config.defaultTTL;
      const expiresAt = new Date(now.getTime() + ttl);

      const entry: CacheEntry<T> = {
        data,
        createdAt: now,
        lastAccessed: now,
        accessCount: 0,
        expiresAt,
        tags: options.tags || [],
        priority: options.priority || 1
      };

      // بررسی حد ظرفیت
      if (this.cache.size >= this.config.maxSize) {
        this.evictLeastUseful();
      }

      this.cache.set(key, entry);
      console.log(`Cache SET: ${key} (expires: ${expiresAt.toISOString()})`);

    } catch (error) {
      console.error('Error setting cache:', error);
    }
  }

  // دریافت از کش
  get(key: string): T | null {
    try {
      const entry = this.cache.get(key);
      
      if (!entry) {
        this.stats.misses++;
        return null;
      }

      // بررسی انقضا
      if (new Date() > entry.expiresAt) {
        this.cache.delete(key);
        this.stats.misses++;
        console.log(`Cache EXPIRED: ${key}`);
        return null;
      }

      // به‌روزرسانی آمار دسترسی
      entry.lastAccessed = new Date();
      entry.accessCount++;
      this.stats.hits++;

      console.log(`Cache HIT: ${key} (access count: ${entry.accessCount})`);
      return entry.data;

    } catch (error) {
      console.error('Error getting from cache:', error);
      this.stats.misses++;
      return null;
    }
  }

  // بررسی وجود کلید
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    if (new Date() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  // حذف از کش
  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      console.log(`Cache DELETE: ${key}`);
    }
    return deleted;
  }

  // حذف بر اساس تگ
  deleteByTag(tag: string): number {
    let deletedCount = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.tags.includes(tag)) {
        this.cache.delete(key);
        deletedCount++;
      }
    }
    
    console.log(`Cache DELETE BY TAG: ${tag} (${deletedCount} entries deleted)`);
    return deletedCount;
  }

  // حذف بر اساس الگو
  deleteByPattern(pattern: RegExp): number {
    let deletedCount = 0;
    
    for (const key of this.cache.keys()) {
      if (pattern.test(key)) {
        this.cache.delete(key);
        deletedCount++;
      }
    }
    
    console.log(`Cache DELETE BY PATTERN: ${pattern} (${deletedCount} entries deleted)`);
    return deletedCount;
  }

  // دریافت یا ایجاد (cache-through pattern)
  async getOrSet<R>(
    key: string,
    factory: () => Promise<R> | R,
    options?: {
      ttl?: number;
      tags?: string[];
      priority?: number;
    }
  ): Promise<R> {
    // تلاش برای دریافت از کش
    const cached = this.get(key);
    if (cached !== null) {
      return cached as R;
    }

    // اگر در کش نبود، تولید کن
    try {
      const data = await factory();
      this.set(key, data as T, options);
      return data;
    } catch (error) {
      console.error(`Error in cache factory for key ${key}:`, error);
      throw error;
    }
  }

  // حذف کمترین مفید (LFU + LRU ترکیبی)
  private evictLeastUseful(): void {
    let leastUsefulKey: string | null = null;
    let leastUsefulScore = Infinity;

    for (const [key, entry] of this.cache.entries()) {
      // محاسبه امتیاز بر اساس فرکانس، تازگی و اولویت
      const now = new Date().getTime();
      const age = now - entry.lastAccessed.getTime();
      const frequency = entry.accessCount;
      const priority = entry.priority;

      // امتیاز کمتر = کمتر مفید
      const score = (frequency * priority) / (age / 1000 + 1);

      if (score < leastUsefulScore) {
        leastUsefulScore = score;
        leastUsefulKey = key;
      }
    }

    if (leastUsefulKey) {
      this.cache.delete(leastUsefulKey);
      console.log(`Cache EVICTED: ${leastUsefulKey} (score: ${leastUsefulScore})`);
    }
  }

  // تمیز کردن ورودی‌های منقضی شده
  private cleanup(): void {
    const now = new Date();
    let expiredCount = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        expiredCount++;
      }
    }

    if (expiredCount > 0) {
      console.log(`Cache CLEANUP: ${expiredCount} expired entries removed`);
    }
  }

  // شروع تایمر تمیزکاری
  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  // توقف تایمر تمیزکاری
  stopCleanupTimer(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  // پاک کردن کل کش
  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    console.log(`Cache CLEARED: ${size} entries removed`);
  }

  // آمار کش
  getStats(): CacheStats {
    const entries = Array.from(this.cache.values());
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? this.stats.hits / totalRequests : 0;

    // تخمین استفاده از حافظه
    const memoryUsage = JSON.stringify(Array.from(this.cache.entries())).length;

    return {
      size: this.cache.size,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate: Math.round(hitRate * 1000) / 10, // درصد با یک رقم اعشار
      memoryUsage,
      oldestEntry: entries.length > 0 ? 
        new Date(Math.min(...entries.map(e => e.createdAt.getTime()))) : null,
      newestEntry: entries.length > 0 ? 
        new Date(Math.max(...entries.map(e => e.createdAt.getTime()))) : null
    };
  }

  // دریافت کلیدهای فعال
  getActiveKeys(): string[] {
    const now = new Date();
    const activeKeys: string[] = [];

    for (const [key, entry] of this.cache.entries()) {
      if (now <= entry.expiresAt) {
        activeKeys.push(key);
      }
    }

    return activeKeys;
  }

  // جزئیات یک ورودی
  getEntryInfo(key: string): any {
    const entry = this.cache.get(key);
    if (!entry) return null;

    return {
      key,
      createdAt: entry.createdAt,
      lastAccessed: entry.lastAccessed,
      accessCount: entry.accessCount,
      expiresAt: entry.expiresAt,
      tags: entry.tags,
      priority: entry.priority,
      isExpired: new Date() > entry.expiresAt,
      timeToExpire: entry.expiresAt.getTime() - new Date().getTime()
    };
  }

  // ریست آمار
  resetStats(): void {
    this.stats = { hits: 0, misses: 0 };
    console.log('Cache stats reset');
  }

  // تنظیم TTL برای کلید موجود
  setTTL(key: string, ttl: number): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    entry.expiresAt = new Date(Date.now() + ttl);
    console.log(`Cache TTL updated: ${key} (new expiry: ${entry.expiresAt.toISOString()})`);
    return true;
  }

  // گرم کردن کش با داده‌های پیش‌ساخته
  async warmup(keys: string[], factory: (key: string) => Promise<T>): Promise<void> {
    console.log(`Cache warmup started for ${keys.length} keys`);
    
    const promises = keys.map(async (key) => {
      try {
        if (!this.has(key)) {
          const data = await factory(key);
          this.set(key, data, { 
            ttl: this.config.defaultTTL,
            tags: ['warmup'],
            priority: 2
          });
        }
      } catch (error) {
        console.error(`Warmup failed for key ${key}:`, error);
      }
    });

    await Promise.all(promises);
    console.log('Cache warmup completed');
  }
}

// کش‌های سراسری برای بخش‌های مختلف
const aiResponseCache = new SmartCache<any>({
  maxSize: 500,
  defaultTTL: 1800000, // 30 minutes
  cleanupInterval: 300000 // 5 minutes
});

const knowledgeCache = new SmartCache<any>({
  maxSize: 1000,
  defaultTTL: 3600000, // 1 hour
  cleanupInterval: 600000 // 10 minutes
});

const userContextCache = new SmartCache<any>({
  maxSize: 200,
  defaultTTL: 900000, // 15 minutes
  cleanupInterval: 300000 // 5 minutes
});

export {
  SmartCache,
  aiResponseCache,
  knowledgeCache,
  userContextCache
};

export type { CacheConfig, CacheStats, CacheEntry };