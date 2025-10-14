import { NextRequest, NextResponse } from 'next/server';

// تابع جستجوی هوشمند در دانش مرکزی AI
async function smartSearch(query: string, type?: string, language = 'fa', tenantId = 'self') {
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();

  try {
    // Build where clause
    const where: any = {
      tenantId,
      isActive: true,
      language
    };

    if (type) where.type = type;

    // جستجو در عنوان و محتوای JSON
    const knowledge = await prisma.aIKnowledge.findMany({
      where: {
        ...where,
        OR: [
          {
            title: {
              contains: query,
              mode: 'insensitive'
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
      ]
    });

    await prisma.$disconnect();
    return knowledge;

  } catch (error) {
    await prisma.$disconnect();
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, type, language = 'fa', tenantId = 'self' } = body;

    if (!query) {
      return NextResponse.json(
        {
          success: false,
          error: 'Query is required'
        },
        { status: 400 }
      );
    }

    const results = await smartSearch(query, type, language, tenantId);

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length,
      query,
      message: `Found ${results.length} matching results`
    });

  } catch (error) {
    console.error('Error in AI search:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Search failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') || undefined;
    const language = searchParams.get('language') || 'fa';
    const tenantId = searchParams.get('tenantId') || 'self';

    if (!query) {
      return NextResponse.json(
        {
          success: false,
          error: 'Query parameter "q" is required'
        },
        { status: 400 }
      );
    }

    const results = await smartSearch(query, type, language, tenantId);

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length,
      query,
      message: `Found ${results.length} matching results`
    });

  } catch (error) {
    console.error('Error in AI search:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Search failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}