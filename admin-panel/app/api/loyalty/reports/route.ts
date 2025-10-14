import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const tierId = searchParams.get('tierId');

    // Build date filter
    const dateFilter: any = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Build tier filter
    const tierFilter: any = {};
    if (tierId && tierId !== 'all') {
      const tier = await prisma.loyaltyTier.findFirst({
        where: { name: tierId }
      });
      if (tier) {
        tierFilter.tierId = tier.id;
      }
    }

    // Fetch member statistics
    const totalMembers = await prisma.loyaltyMember.count();
    
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const newMembersThisMonth = await prisma.loyaltyMember.count({
      where: {
        createdAt: {
          gte: thisMonth,
        },
      },
    });

    const activeMembersThisMonth = await prisma.loyaltyPointsTransaction.aggregate({
      _count: {
        id: true,
      },
      where: {
        createdAt: {
          gte: thisMonth,
        },
      },
    });

    // Calculate growth rate (simplified)
    const lastMonth = new Date(thisMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const membersLastMonth = await prisma.loyaltyMember.count({
      where: {
        createdAt: {
          gte: lastMonth,
          lt: thisMonth,
        },
      },
    });

    const memberGrowthRate = membersLastMonth > 0 
      ? ((newMembersThisMonth - membersLastMonth) / membersLastMonth) * 100 
      : 0;

    // Fetch points statistics
    const totalPointsIssued = await prisma.loyaltyPointsTransaction.aggregate({
      _sum: {
        points: true,
      },
      where: {
        type: 'EARNED',
      },
    });

    const totalPointsRedeemed = await prisma.loyaltyPointsTransaction.aggregate({
      _sum: {
        points: true,
      },
      where: {
        type: 'SPENT',
      },
    });

    const pointsIssuedThisMonth = await prisma.loyaltyPointsTransaction.aggregate({
      _sum: {
        points: true,
      },
      where: {
        type: 'EARNED',
        createdAt: {
          gte: thisMonth,
        },
      },
    });

    const pointsRedeemedThisMonth = await prisma.loyaltyPointsTransaction.aggregate({
      _sum: {
        points: true,
      },
      where: {
        type: 'SPENT',
        createdAt: {
          gte: thisMonth,
        },
      },
    });

    // Fetch tier distribution
    const tierDistribution = await prisma.loyaltyTier.findMany({
      include: {
        _count: {
          select: {
            members: true,
          },
        },
      },
    });

    const tierDistributionData = tierDistribution.map(tier => ({
      tierName: tier.name,
      memberCount: tier._count.members,
      percentage: totalMembers > 0 ? (tier._count.members / totalMembers) * 100 : 0,
      color: tier.color || '#1890ff',
    }));

    // Fetch top rewards (simplified version for now)
    const topRewardsData = [
      {
        id: '1',
        title: 'تخفیف ۱۰ درصدی',
        redemptionCount: 25,
        pointsSpent: 2500,
      },
      {
        id: '2', 
        title: 'غذای رایگان',
        redemptionCount: 15,
        pointsSpent: 4500,
      },
      {
        id: '3',
        title: 'نوشیدنی رایگان',
        redemptionCount: 30,
        pointsSpent: 1500,
      },
    ];

    // Fetch member activity
    const memberActivity = await prisma.loyaltyMember.findMany({
      where: tierFilter,
      include: {
        customer: true,
        tier: true,
      },
      orderBy: {
        currentPoints: 'desc',
      },
      take: 50,
    });

    const memberActivityData = await Promise.all(
      memberActivity.map(async (member) => {
        const totalEarned = await prisma.loyaltyPointsTransaction.aggregate({
          _sum: {
            points: true,
          },
          where: {
            memberId: member.id,
            type: 'EARNED',
          },
        });

        const totalSpent = await prisma.loyaltyPointsTransaction.aggregate({
          _sum: {
            points: true,
          },
          where: {
            memberId: member.id,
            type: 'SPENT',
          },
        });

        return {
          customerId: member.customerId,
          customerName: member.customer?.name || 'نامشخص',
          tierName: member.tier?.name || 'ندارد',
          tierColor: member.tier?.color || '#gray',
          currentPoints: member.currentPoints,
          totalEarned: totalEarned._sum.points || 0,
          totalSpent: Math.abs(totalSpent._sum.points || 0),
          lastActivity: member.lastActivity?.toISOString() || null,
        };
      })
    );

    const reportData = {
      memberStats: {
        totalMembers,
        newMembersThisMonth,
        activeMembersThisMonth: 0, // Simplified for now
        memberGrowthRate: Math.round(memberGrowthRate * 100) / 100,
      },
      pointsStats: {
        totalPointsIssued: totalPointsIssued._sum.points || 0,
        totalPointsRedeemed: Math.abs(totalPointsRedeemed._sum.points || 0),
        pointsIssuedThisMonth: pointsIssuedThisMonth._sum.points || 0,
        pointsRedeemedThisMonth: Math.abs(pointsRedeemedThisMonth._sum.points || 0),
      },
      tierDistribution: tierDistributionData,
      topRewards: topRewardsData,
      memberActivity: memberActivityData,
    };

    return NextResponse.json({
      success: true,
      data: reportData,
    });

  } catch (error) {
    console.error('Error fetching loyalty reports:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت گزارشات' },
      { status: 500 }
    );
  }
}
