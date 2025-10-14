import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_req: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    const sessionId = params.sessionId;
    const logs = await prisma.activityLog.findMany({
      where: { entityType: 'AI', action: 'AI_CHAT', details: { contains: `"sessionId":"${sessionId}"` } },
      orderBy: { createdAt: 'asc' },
      take: 500,
    });
    
    const messages = logs.map(l => {
      let d: any = {};
      try { d = JSON.parse(l.details || '{}'); } catch {}
      return {
        id: l.id,
        role: d.message ? 'user' : 'ai',
        channel: d.channel,
        message: d.message,
        answer: d.answer,
        userName: d.userName,
        userPhone: d.userPhone,
        userEmail: d.userEmail,
        createdAt: l.createdAt,
      };
    });
    
    return NextResponse.json({ sessionId, messages });
  } catch (e) {
    return NextResponse.json({ error: 'AI_CONVERSATION_DETAIL_FAILED' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    const sessionId = params.sessionId;
    await prisma.activityLog.deleteMany({
      where: { entityType: 'AI', action: 'AI_CHAT', details: { contains: `"sessionId":"${sessionId}"` } },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json({ error: 'Failed to delete conversation' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';