import { NextRequest, NextResponse } from 'next/server';
import { getVectorEngine } from '@/lib/ai/vector-engine';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      query, 
      tenantId = 'self', 
      language = 'fa',
      limit = 5,
      threshold = 0.1
    } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Query is required and must be a string' 
        },
        { status: 400 }
      );
    }

    const vectorEngine = getVectorEngine();
    
    // جستجوی پیشرفته
    const results = await vectorEngine.semanticSearch(
      query, 
      tenantId, 
      language, 
      Math.min(limit, 20) // حداکثر 20 نتیجه
    );

    // فرمت کردن نتایج برای API
    const formattedResults = results.map(result => ({
      id: result.document.id,
      content: result.document.content.substring(0, 300) + (result.document.content.length > 300 ? '...' : ''),
      fullContent: result.document.content,
      similarity: Math.round(result.similarity * 1000) / 1000,
      relevanceScore: Math.round(result.relevanceScore * 1000) / 1000,
      metadata: {
        type: result.document.metadata.type,
        category: result.document.metadata.category,
        priority: result.document.metadata.priority,
        language: result.document.metadata.language,
        lastUpdated: result.document.metadata.lastUpdated
      }
    }));

    return NextResponse.json({
      success: true,
      data: {
        query,
        results: formattedResults,
        total: formattedResults.length,
        searchParams: {
          tenantId,
          language,
          limit,
          threshold
        }
      },
      message: `Found ${formattedResults.length} relevant results`
    });

  } catch (error) {
    console.error('Error in vector search API:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to perform vector search',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId') || 'self';

    const vectorEngine = getVectorEngine();
    const stats = vectorEngine.getIndexStats(tenantId);

    return NextResponse.json({
      success: true,
      data: stats,
      message: 'Vector index statistics retrieved successfully'
    });

  } catch (error) {
    console.error('Error getting vector stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve vector statistics'
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';