import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const knowledge = await prisma.aIKnowledge.findUnique({
      where: { id: params.id }
    });

    await prisma.$disconnect();

    if (!knowledge) {
      return NextResponse.json(
        {
          success: false,
          error: 'AI knowledge not found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: knowledge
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

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { 
      type,
      title,
      data,
      language,
      isActive,
      priority
    } = body;

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const updatedKnowledge = await prisma.aIKnowledge.update({
      where: { id: params.id },
      data: {
        ...(type && { type }),
        ...(title && { title }),
        ...(data && { data }),
        ...(language && { language }),
        ...(isActive !== undefined && { isActive }),
        ...(priority !== undefined && { priority }),
        version: { increment: 1 }
      }
    });

    await prisma.$disconnect();

    return NextResponse.json({
      success: true,
      data: updatedKnowledge,
      message: 'AI knowledge updated successfully'
    });

  } catch (error) {
    console.error('Error updating AI knowledge:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update AI knowledge',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    await prisma.aIKnowledge.delete({
      where: { id: params.id }
    });

    await prisma.$disconnect();

    return NextResponse.json({
      success: true,
      message: 'AI knowledge deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting AI knowledge:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete AI knowledge',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}