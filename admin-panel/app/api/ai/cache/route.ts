import { NextRequest, NextResponse } from 'next/server';
import { aiResponseCache, knowledgeCache, userContextCache } from '@/lib/ai/smart-cache';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cacheType = searchParams.get('type') || 'all';

    let stats: any = {};

    if (cacheType === 'all' || cacheType === 'responses') {
      stats.aiResponses = aiResponseCache.getStats();
    }

    if (cacheType === 'all' || cacheType === 'knowledge') {
      stats.knowledge = knowledgeCache.getStats();
    }

    if (cacheType === 'all' || cacheType === 'context') {
      stats.userContext = userContextCache.getStats();
    }

    return NextResponse.json({
      success: true,
      data: stats,
      message: 'Cache statistics retrieved successfully'
    });

  } catch (error) {
    console.error('Error getting cache stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve cache statistics'
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, key, tag, pattern } = body;

    let result: any = {};

    const caches = {
      responses: aiResponseCache,
      knowledge: knowledgeCache,
      context: userContextCache
    };

    if (key) {
      // حذف کلید مشخص
      const targetCache = type ? caches[type as keyof typeof caches] : null;
      if (targetCache) {
        result[type] = targetCache.delete(key);
      } else {
        // حذف از همه کش‌ها
        result = {
          responses: aiResponseCache.delete(key),
          knowledge: knowledgeCache.delete(key),
          context: userContextCache.delete(key)
        };
      }
    } else if (tag) {
      // حذف بر اساس تگ
      const targetCache = type ? caches[type as keyof typeof caches] : null;
      if (targetCache) {
        result[type] = targetCache.deleteByTag(tag);
      } else {
        result = {
          responses: aiResponseCache.deleteByTag(tag),
          knowledge: knowledgeCache.deleteByTag(tag),
          context: userContextCache.deleteByTag(tag)
        };
      }
    } else if (pattern) {
      // حذف بر اساس الگو
      const regex = new RegExp(pattern);
      const targetCache = type ? caches[type as keyof typeof caches] : null;
      if (targetCache) {
        result[type] = targetCache.deleteByPattern(regex);
      } else {
        result = {
          responses: aiResponseCache.deleteByPattern(regex),
          knowledge: knowledgeCache.deleteByPattern(regex),
          context: userContextCache.deleteByPattern(regex)
        };
      }
    } else if (type === 'all') {
      // پاک کردن همه کش‌ها
      aiResponseCache.clear();
      knowledgeCache.clear();
      userContextCache.clear();
      result = { message: 'All caches cleared' };
    } else if (type && caches[type as keyof typeof caches]) {
      // پاک کردن کش مشخص
      caches[type as keyof typeof caches].clear();
      result[type] = 'cleared';
    }

    return NextResponse.json({
      success: true,
      data: result,
      message: 'Cache operation completed successfully'
    });

  } catch (error) {
    console.error('Error managing cache:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to manage cache'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, type, key, data, options } = body;

    const caches = {
      responses: aiResponseCache,
      knowledge: knowledgeCache,
      context: userContextCache
    };

    if (action === 'set' && type && key && data) {
      // تنظیم داده در کش
      const cache = caches[type as keyof typeof caches];
      if (cache) {
        cache.set(key, data, options);
        return NextResponse.json({
          success: true,
          message: `Data set in ${type} cache`
        });
      }
    } else if (action === 'warmup' && type) {
      // گرم کردن کش
      const cache = caches[type as keyof typeof caches];
      if (cache && Array.isArray(body.keys) && typeof body.factory === 'function') {
        await cache.warmup(body.keys, body.factory);
        return NextResponse.json({
          success: true,
          message: `${type} cache warmed up`
        });
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Invalid cache operation parameters'
      },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error in cache operation:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to perform cache operation'
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';