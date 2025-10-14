// ===============================================
// 🔗 API برای آمار تیم
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import type { TeamStats } from '@/types/team-management';

export async function GET(request: NextRequest) {
  try {
    // Mock stats data
    const mockStats: TeamStats = {
      totalEmployees: 25,
      activeEmployees: 23,
      onLeaveEmployees: 2,
      departments: {
        'kitchen': 8,
        'service': 10,
        'management': 4,
        'delivery': 3
      }
    };

    return NextResponse.json({
      success: true,
      data: mockStats
    });
  } catch (error) {
    console.error('Error fetching team stats:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت آمار تیم' },
      { status: 500 }
    );
  }
}
