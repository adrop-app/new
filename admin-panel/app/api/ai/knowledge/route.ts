import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const tenantId = searchParams.get('tenantId') || 'self';
    const language = searchParams.get('language') || 'fa';
    const isActive = searchParams.get('isActive');

    // Build where clause dynamically
    const where: any = { tenantId };
    
    if (type) where.type = type;
    if (language) where.language = language;
    if (isActive !== null) where.isActive = isActive === 'true';

    // Dynamic import to avoid build-time issues
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const knowledge = await prisma.aIKnowledge.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    await prisma.$disconnect();

    return NextResponse.json({
      success: true,
      data: knowledge,
      count: knowledge.length
    });

  } catch (error) {
    console.error('Error fetching AI knowledge:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch AI knowledge',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      tenantId = 'self',
      type,
      title,
      data,
      language = 'fa',
      isActive = true,
      priority = 0,
      createdBy
    } = body;

    // Validation
    if (!type || !data) {
      return NextResponse.json(
        {
          success: false,
          error: 'Type and data are required'
        },
        { status: 400 }
      );
    }

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const knowledge = await prisma.aIKnowledge.create({
      data: {
        tenantId,
        type,
        title,
        data,
        language,
        isActive,
        priority,
        createdBy
      }
    });

    await prisma.$disconnect();

    return NextResponse.json({
      success: true,
      data: knowledge,
      message: 'AI knowledge created successfully'
    });

  } catch (error) {
    console.error('Error creating AI knowledge:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create AI knowledge',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}