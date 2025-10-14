import { NextRequest, NextResponse } from 'next/server';

// تابع ایجاد context برای AI بر اساس دانش مرکزی
async function generateAIContext(query: string, language = 'fa', tenantId = 'self') {
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();

  try {
    // جستجو در دانش مرکزی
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
      take: 10 // حداکثر 10 نتیجه
    });

    // دریافت تنظیمات AI
    const aiSettings = await prisma.aISettings.findUnique({
      where: { id: 'ai_system' }
    });

    await prisma.$disconnect();

    // ساخت context
    const context = {
      knowledge: relevantKnowledge,
      settings: aiSettings,
      query,
      language,
      timestamp: new Date().toISOString()
    };

    return context;

  } catch (error) {
    await prisma.$disconnect();
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      query, 
      language = 'fa', 
      tenantId = 'self',
      includeSettings = true 
    } = body;

    if (!query) {
      return NextResponse.json(
        {
          success: false,
          error: 'Query is required'
        },
        { status: 400 }
      );
    }

    const context = await generateAIContext(query, language, tenantId);

    return NextResponse.json({
      success: true,
      data: context,
      message: 'AI context generated successfully'
    });

  } catch (error) {
    console.error('Error generating AI context:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate AI context',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}