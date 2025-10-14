import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId') || 'self';

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const settings = await prisma.aISettings.findUnique({
      where: { 
        id: 'ai_system',
        tenantId 
      }
    });

    await prisma.$disconnect();

    return NextResponse.json({
      success: true,
      data: settings
    });

  } catch (error) {
    console.error('Error fetching AI settings:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch AI settings',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId = 'self', ...updateData } = body;

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const settings = await prisma.aISettings.upsert({
      where: { 
        id: 'ai_system'
      },
      update: {
        ...updateData,
        tenantId
      },
      create: {
        id: 'ai_system',
        tenantId,
        ...updateData
      }
    });

    await prisma.$disconnect();

    return NextResponse.json({
      success: true,
      data: settings,
      message: 'AI settings updated successfully'
    });

  } catch (error) {
    console.error('Error updating AI settings:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update AI settings',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}