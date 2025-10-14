import { NextRequest, NextResponse } from 'next/server';
import { getVectorEngine } from '@/lib/ai/vector-engine';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId = 'self', force = false } = body;

    const vectorEngine = getVectorEngine();
    
    // بررسی آمار فعلی
    const currentStats = vectorEngine.getIndexStats(tenantId);
    
    if (!force && currentStats.totalChunks > 0) {
      return NextResponse.json({
        success: false,
        error: 'Index already exists. Use force=true to rebuild.',
        currentStats
      }, { status: 400 });
    }

    // بازسازی ایندکس
    console.log(`Starting index rebuild for tenant: ${tenantId}`);
    await vectorEngine.rebuildIndex(tenantId);
    
    // آمار جدید
    const newStats = vectorEngine.getIndexStats(tenantId);
    
    return NextResponse.json({
      success: true,
      data: {
        tenantId,
        rebuiltAt: new Date().toISOString(),
        stats: newStats
      },
      message: `Vector index rebuilt successfully for tenant: ${tenantId}`
    });

  } catch (error) {
    console.error('Error rebuilding vector index:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to rebuild vector index',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';