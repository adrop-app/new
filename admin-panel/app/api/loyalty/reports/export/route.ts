import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import ExcelJS from 'exceljs';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const tierId = searchParams.get('tierId');
    const format = searchParams.get('format');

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

    // Fetch data for export
    const members = await prisma.loyaltyMember.findMany({
      where: tierFilter,
      include: {
        customer: true,
        tier: true,
      },
    });

    const transactions = await prisma.loyaltyPointsTransaction.findMany({
      where: {
        ...dateFilter,
        memberId: tierFilter.tierId ? {
          in: members.map(m => m.id)
        } : undefined,
      },
      include: {
        member: {
          include: {
            customer: true,
            tier: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Simplified redemptions for now
    const redemptions: any[] = [];

    if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      
      // Members sheet
      const membersSheet = workbook.addWorksheet('اعضا');
      membersSheet.columns = [
        { header: 'نام مشتری', key: 'name', width: 20 },
        { header: 'سطح', key: 'tier', width: 15 },
        { header: 'امتیاز فعلی', key: 'currentPoints', width: 15 },
        { header: 'کل کسب شده', key: 'totalEarned', width: 15 },
        { header: 'کل مصرف شده', key: 'totalSpent', width: 15 },
        { header: 'تاریخ عضویت', key: 'joinDate', width: 20 },
      ];

      const membersData = await Promise.all(
        members.map(async (member) => {
          const totalEarned = await prisma.loyaltyPointsTransaction.aggregate({
            _sum: { points: true },
            where: { memberId: member.id, type: 'EARNED' },
          });
          
          const totalSpent = await prisma.loyaltyPointsTransaction.aggregate({
            _sum: { points: true },
            where: { memberId: member.id, type: 'SPENT' },
          });

          return {
            name: member.customer?.name || 'نامشخص',
            tier: member.tier?.name || 'ندارد',
            currentPoints: member.currentPoints,
            totalEarned: totalEarned._sum.points || 0,
            totalSpent: Math.abs(totalSpent._sum.points || 0),
            joinDate: member.createdAt.toLocaleDateString('fa-IR'),
          };
        })
      );

      membersSheet.addRows(membersData);

      // Transactions sheet
      const transactionsSheet = workbook.addWorksheet('تراکنش‌ها');
      transactionsSheet.columns = [
        { header: 'مشتری', key: 'customer', width: 20 },
        { header: 'نوع', key: 'type', width: 15 },
        { header: 'امتیاز', key: 'points', width: 15 },
        { header: 'دلیل', key: 'reason', width: 30 },
        { header: 'تاریخ', key: 'date', width: 20 },
      ];

      const transactionsData = transactions.map(transaction => ({
        customer: transaction.member?.customer?.name || 'نامشخص',
        type: transaction.type === 'EARNED' ? 'کسب' : 'مصرف',
        points: transaction.points,
        reason: transaction.reason || 'ندارد',
        date: transaction.createdAt.toLocaleDateString('fa-IR'),
      }));

      transactionsSheet.addRows(transactionsData);

      // Redemptions sheet
      const redemptionsSheet = workbook.addWorksheet('جوایز مصرف شده');
      redemptionsSheet.columns = [
        { header: 'مشتری', key: 'customer', width: 20 },
        { header: 'جایزه', key: 'reward', width: 30 },
        { header: 'امتیاز مصرف شده', key: 'pointsUsed', width: 20 },
        { header: 'وضعیت', key: 'status', width: 15 },
        { header: 'تاریخ', key: 'date', width: 20 },
      ];

      const redemptionsData = redemptions.map(redemption => ({
        customer: redemption.customer?.name || 'نامشخص',
        reward: redemption.reward?.title || 'نامشخص',
        pointsUsed: redemption.pointsUsed,
        status: redemption.status === 'PENDING' ? 'در انتظار' : 
                redemption.status === 'APPROVED' ? 'تایید شده' : 'لغو شده',
        date: redemption.createdAt.toLocaleDateString('fa-IR'),
      }));

      redemptionsSheet.addRows(redemptionsData);

      // Style headers
      [membersSheet, transactionsSheet, redemptionsSheet].forEach(sheet => {
        sheet.getRow(1).eachCell(cell => {
          cell.font = { bold: true };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' },
          };
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="loyalty-report-${new Date().toISOString().split('T')[0]}.xlsx"`,
        },
      });
    }

    return NextResponse.json({
      success: false,
      error: 'فرمت پشتیبانی نشده',
    });

  } catch (error) {
    console.error('Error exporting loyalty reports:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در خروجی گزارشات' },
      { status: 500 }
    );
  }
}
