import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import ExcelJS from 'exceljs';
import dayjs from 'dayjs';

// GET - دانلود گزارش Excel
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate') || dayjs().subtract(7, 'days').format('YYYY-MM-DD');
    const endDate = searchParams.get('endDate') || dayjs().format('YYYY-MM-DD');
    const period = searchParams.get('period') || 'daily';

    const start = new Date(startDate);
    const end = new Date(endDate + 'T23:59:59');

    // دریافت داده‌های مورد نیاز
    const [orders, totalStats, popularItems] = await Promise.all([
      prisma.order.findMany({
        where: {
          createdAt: {
            gte: start,
            lte: end
          }
        },
        include: {
          items: {
            include: {
              menuItem: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      
      prisma.order.aggregate({
        where: {
          createdAt: {
            gte: start,
            lte: end
          }
        },
        _sum: {
          totalAmount: true
        },
        _count: true,
        _avg: {
          totalAmount: true
        }
      }),

      prisma.orderItem.groupBy({
        by: ['menuItemId'],
        where: {
          order: {
            createdAt: {
              gte: start,
              lte: end
            }
          }
        },
        _sum: {
          quantity: true
        },
        orderBy: {
          _sum: {
            quantity: 'desc'
          }
        },
        take: 10
      })
    ]);

    // ایجاد فایل Excel
    const workbook = new ExcelJS.Workbook();
    
    // شیت خلاصه آمار
    const summarySheet = workbook.addWorksheet('خلاصه آمار');
    summarySheet.columns = [
      { header: 'شاخص', key: 'metric', width: 30 },
      { header: 'مقدار', key: 'value', width: 20 },
      { header: 'واحد', key: 'unit', width: 15 }
    ];

    summarySheet.addRows([
      { metric: 'تعداد کل سفارشات', value: totalStats._count, unit: 'عدد' },
      { metric: 'مجموع درآمد', value: totalStats._sum.totalAmount || 0, unit: 'تومان' },
      { metric: 'میانگین ارزش سفارش', value: Math.round(totalStats._avg.totalAmount || 0), unit: 'تومان' },
      { metric: 'دوره گزارش', value: `${startDate} تا ${endDate}`, unit: '' }
    ]);

    // شیت سفارشات
    const ordersSheet = workbook.addWorksheet('سفارشات');
    ordersSheet.columns = [
      { header: 'شماره سفارش', key: 'orderNumber', width: 15 },
      { header: 'تاریخ', key: 'date', width: 15 },
      { header: 'شماره مشتری', key: 'customerPhone', width: 15 },
      { header: 'مبلغ کل', key: 'totalAmount', width: 15 },
      { header: 'وضعیت', key: 'status', width: 15 },
      { header: 'نوع سفارش', key: 'type', width: 15 }
    ];

    orders.forEach(order => {
      ordersSheet.addRow({
        orderNumber: order.orderNumber,
        date: dayjs(order.createdAt).format('YYYY/MM/DD HH:mm'),
        customerPhone: order.customerPhone || 'مهمان',
        totalAmount: order.totalAmount,
        status: getStatusText(order.status),
        type: getTypeText(order.type)
      });
    });

    // شیت آقلام محبوب
    const popularSheet = workbook.addWorksheet('محبوب‌ترین غذاها');
    popularSheet.columns = [
      { header: 'رتبه', key: 'rank', width: 10 },
      { header: 'نام محصول', key: 'name', width: 30 },
      { header: 'تعداد سفارش', key: 'count', width: 15 }
    ];

    for (let i = 0; i < popularItems.length; i++) {
      const item = popularItems[i];
      const menuItem = await prisma.menuItem.findUnique({
        where: { id: item.menuItemId }
      });
      
      popularSheet.addRow({
        rank: i + 1,
        name: menuItem?.name || 'نامشخص',
        count: item._sum.quantity
      });
    }

    // تنظیمات استایل
    [summarySheet, ordersSheet, popularSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6F3FF' }
      };
    });

    // تولید فایل
    const buffer = await workbook.xlsx.writeBuffer();
    
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename=analytics-${startDate}-${endDate}.xlsx`
      }
    });

  } catch (error) {
    console.error('Export Error:', error);
    return NextResponse.json({ 
      error: 'خطا در تولید گزارش' 
    }, { status: 500 });
  }
}

function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    'PENDING': 'در انتظار',
    'CONFIRMED': 'تایید شده',
    'PREPARING': 'در حال آماده‌سازی',
    'READY': 'آماده',
    'SERVED': 'سرو شده',
    'COMPLETED': 'تکمیل شده',
    'CANCELLED': 'لغو شده'
  };
  return statusMap[status] || status;
}

function getTypeText(type: string): string {
  const typeMap: Record<string, string> = {
    'DINE_IN': 'حضوری',
    'TAKEAWAY': 'بیرون بر',
    'DELIVERY': 'تحویل'
  };
  return typeMap[type] || type;
}

