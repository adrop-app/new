import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ActivityLog } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId') || undefined;
    const channel = searchParams.get('role') || undefined;
    const page = Number(searchParams.get('page') || '1');
    const pageSize = Math.min(Number(searchParams.get('pageSize') || '20'), 100);

    // Group by sessionId (from ActivityLog.details)
    const logs = await prisma.activityLog.findMany({
      where: {
        entityType: 'AI',
        action: 'AI_CHAT',
        ...(tenantId ? { details: { contains: `"tenantId":"${tenantId}"` } } : {}),
        ...(channel ? { details: { contains: `"channel":"${channel}"` } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });

    // Build sessions list (best-effort parse)
    const items = logs.map((l: ActivityLog) => {
      let d: any = {};
      try { 
        d = JSON.parse(l.details || '{}'); 
      } catch {}
      
      return {
        id: l.id,
        userId: l.userId,
        sessionId: d.sessionId || null,
        channel: d.channel,
        tenantId: d.tenantId,
        message: d.message,
        answer: d.answer,
        customerName: d.userName,
        customerPhone: d.userPhone,
        customerEmail: d.userEmail,
        createdAt: l.createdAt,
      };
    });

    return NextResponse.json({ items, page, pageSize });
  } catch (e) {
    return NextResponse.json({ error: 'AI_CONVERSATIONS_FAILED' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
