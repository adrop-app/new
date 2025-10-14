import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/dashboard - آمار کلی داشبورد باشگاه مشتریان
export async function GET() {
  try {
    // آمار کلی
    const [
      totalMembers,
      activeMembers,
      totalTiers,
      totalRewards,
      totalPointsIssued,
      totalPointsRedeemed,
      recentTransactions,
      membersByTier,
      pointsThisMonth,
      redemptionsThisMonth
    ] = await Promise.all([
      // تعداد کل اعضا
      prisma.loyaltyMember.count(),
      
      // تعداد اعضای فعال
      prisma.loyaltyMember.count({
        where: { isActive: true }
      }),
      
      // تعداد سطوح فعال
      prisma.loyaltyTier.count({
        where: { isActive: true }
      }),
      
      // تعداد جوایز فعال
      prisma.loyaltyReward.count({
        where: { isActive: true }
      }),
      
      // کل امتیازات صادر شده
      prisma.loyaltyPointsTransaction.aggregate({
        where: { type: 'EARNED' },
        _sum: { points: true }
      }),
      
      // کل امتیازات مصرف شده
      prisma.loyaltyPointsTransaction.aggregate({
        where: { type: 'SPENT' },
        _sum: { points: true }
      }),
      
      // آخرین تراکنش‌ها
      prisma.loyaltyPointsTransaction.findMany({
        take: 10,
        include: {
          member: {
            include: {
              customer: {
                select: {
                  name: true,
                  phone: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      
      // توزیع اعضا بر اساس سطح
      prisma.loyaltyTier.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: { members: true }
          }
        },
        orderBy: { minPoints: 'asc' }
      }),
      
      // امتیازات این ماه
      prisma.loyaltyPointsTransaction.aggregate({
        where: {
          type: 'EARNED',
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        },
        _sum: { points: true }
      }),
      
      // مصرف جوایز این ماه
      prisma.loyaltyRewardRedemption.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      })
    ]);

    // محاسبه نرخ مشارکت
    const participationRate = totalMembers > 0 ? (activeMembers / totalMembers) * 100 : 0;
    
    // محاسبه میانگین امتیاز هر عضو
    const avgPointsPerMember = totalMembers > 0 
      ? ((totalPointsIssued._sum.points || 0) / totalMembers) 
      : 0;

    const dashboardData = {
      summary: {
        totalMembers,
        activeMembers,
        totalTiers,
        totalRewards,
        participationRate: Math.round(participationRate * 100) / 100,
        avgPointsPerMember: Math.round(avgPointsPerMember)
      },
      
      points: {
        totalIssued: totalPointsIssued._sum.points || 0,
        totalRedeemed: Math.abs(totalPointsRedeemed._sum.points || 0),
        currentMonth: pointsThisMonth._sum.points || 0,
        redemptionsThisMonth
      },
      
      membersByTier: membersByTier.map(tier => ({
        id: tier.id,
        name: tier.name,
        color: tier.color,
        memberCount: tier._count.members,
        percentage: totalMembers > 0 
          ? Math.round((tier._count.members / totalMembers) * 100) 
          : 0
      })),
      
      recentActivity: recentTransactions.map(transaction => ({
        id: transaction.id,
        customerName: transaction.member.customer.name,
        customerPhone: transaction.member.customer.phone,
        points: transaction.points,
        type: transaction.type,
        reason: transaction.reason,
        details: transaction.details,
        createdAt: transaction.createdAt
      }))
    };

    return NextResponse.json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    console.error('Error fetching loyalty dashboard:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت آمار داشبورد' },
      { status: 500 }
    );
  }
}
