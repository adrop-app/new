import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ReservationStatus } from '@prisma/client';
import moment from 'moment-jalaali';

// تنظیم moment-jalaali
moment.loadPersian({ usePersianDigits: false, dialect: 'persian-modern' });

// Helper functions برای تبدیل تاریخ
function convertPersianToGregorian(persianOrIsoDate: string, time: string = '00:00'): Date {
  // Accept both Persian (jYYYY/jMM/jDD) and ISO (YYYY-MM-DD) inputs
  // Normalize hours/minutes
  const [hour, minute] = (time || '00:00').split(':').map((n) => parseInt(n, 10) || 0);
  let m: moment.Moment;

  // Detect ISO format
  const isISO = /^\d{4}-\d{2}-\d{2}$/.test(persianOrIsoDate);
  if (isISO) {
    // Parse Gregorian, then set time
    m = moment(persianOrIsoDate, 'YYYY-MM-DD');
    if (!m.isValid()) m = moment(persianOrIsoDate);
  } else {
    // Parse Persian date
    m = moment(persianOrIsoDate, 'jYYYY/jMM/jDD');
  }

  if (!m.isValid()) {
    // Last-resort naive parse to avoid crashes
    const [y, mo, d] = persianOrIsoDate.split(/[\/\-]/).map((t) => parseInt(t, 10));
    const approx = new Date((y || 1970), (mo || 1) - 1, (d || 1), hour, minute);
    return approx;
  }

  // Apply time components
  m = m.clone().hour(hour).minute(minute).second(0).millisecond(0);
  return m.toDate();
}

function convertGregorianToPersian(gregorianDate: Date): string {
  try {
    return moment(gregorianDate).format('jYYYY/jMM/jDD');
  } catch (error) {
    console.error('خطا در تبدیل تاریخ میلادی:', error);
    // بازگشت به روش قدیمی در صورت خطا
    const year = gregorianDate.getFullYear() + 621;
    const month = (gregorianDate.getMonth() + 1).toString().padStart(2, '0');
    const day = gregorianDate.getDate().toString().padStart(2, '0');
    return `${year}/${month}/${day}`;
  }
}

function formatTime(date: Date): string {
  return date.toTimeString().slice(0, 5);
}

// GET /api/reservations - دریافت رزروها با تقویم شمسی
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const persianDate = searchParams.get('date'); // فرمت: 1403/05/15
    const tableId = searchParams.get('tableId');
    const customerPhone = searchParams.get('customerPhone');
    const upcoming = searchParams.get('upcoming') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    console.log('📅 دریافت رزروها:', { status, persianDate, tableId, customerPhone, upcoming });
    
    // ساخت شرط‌های جستجو
    const where: any = {};
    
    if (status) {
      where.status = status as ReservationStatus;
    }
    if (tableId) {
      where.tableId = tableId;
    }
    if (customerPhone) {
      where.customerPhone = { contains: customerPhone };
    }
    
    // فیلتر تاریخ شمسی
    if (persianDate) {
      const startOfDay = convertPersianToGregorian(persianDate, '00:00');
      const endOfDay = convertPersianToGregorian(persianDate, '23:59');
      where.startTime = {
        gte: startOfDay,
        lte: endOfDay
      };
    }
    
    // فیلتر رزروهای آینده
    if (upcoming) {
      where.startTime = {
        gte: new Date()
      };
    }

    // دریافت رزروها از دیتابیس
    const reservations = await prisma.reservation.findMany({
      where,
      include: {
        table: {
          select: {
            id: true,
            number: true,
            capacity: true,
            location: true,
            type: true,
            status: true
          }
        }
      },
      orderBy: {
        startTime: 'asc'
      },
      skip: (page - 1) * limit,
      take: limit
    });

    // تبدیل تاریخ‌ها به شمسی
    const formattedReservations = reservations.map(reservation => {
      const persianDate = convertGregorianToPersian(reservation.startTime);
      const persianTime = formatTime(reservation.startTime);
      
      return {
        ...reservation,
        persianDate,
        persianTime,
        persianEndTime: formatTime(reservation.endTime),
        status: reservation.status.toLowerCase(),
        table: {
          ...reservation.table,
          type: reservation.table.type.toLowerCase(),
          status: reservation.table.status.toLowerCase(),
          name: `میز ${reservation.table.number}`,
          hall: reservation.table.location || 'سالن اصلی'
        }
      };
    });

    // شمارش کل رزروها
    const total = await prisma.reservation.count({ where });

    // محاسبه آمار
    const stats = await prisma.reservation.groupBy({
      by: ['status'],
      _count: { id: true },
      where: {
        startTime: {
          gte: new Date()
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        reservations: formattedReservations,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        stats: stats.reduce((acc, stat) => {
          acc[stat.status.toLowerCase()] = stat._count.id;
          return acc;
        }, {} as Record<string, number>)
      }
    });

  } catch (error) {
    console.error('❌ خطا در دریافت رزروها:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در دریافت رزروها',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}

// POST /api/reservations - ایجاد رزرو جدید
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // اعتبارسنجی داده‌ها - پذیرش هر دو فرمت persianDate و reservationDate
    const persianDate = data.persianDate || data.reservationDate;
    const time = data.time || '19:00';
    
    if (!data.tableId || !data.customerName || !data.customerPhone || !persianDate || !data.partySize) {
      console.error('❌ Missing required fields:', {
        tableId: !!data.tableId,
        customerName: !!data.customerName,
        customerPhone: !!data.customerPhone,
        persianDate: !!persianDate,
        partySize: !!data.partySize
      });
      return NextResponse.json(
        { success: false, error: 'فیلدهای میز، نام مشتری، تلفن، تاریخ و تعداد نفرات اجباری هستند' },
        { status: 400 }
      );
    }

    // تبدیل تاریخ شمسی به میلادی
    const reservationDate = convertPersianToGregorian(persianDate, time);
    const startTime = reservationDate;
    
    // استفاده از endTime ارسالی یا 2 ساعت پیش‌فرض
    let endTime;
    if (data.endTime) {
      endTime = convertPersianToGregorian(persianDate, data.endTime);
    } else {
      endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // 2 ساعت پیش‌فرض
    }

    console.log('تاریخ‌های تبدیل شده:', {
      persianDate,
      time,
      endTimeInput: data.endTime,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    });

    // بررسی ظرفیت میز
    const table = await prisma.table.findUnique({
      where: { id: data.tableId }
    });

    if (!table) {
      return NextResponse.json(
        { success: false, error: 'میز یافت نشد' },
        { status: 404 }
      );
    }

    if (data.partySize > table.capacity) {
      return NextResponse.json(
        { success: false, error: `ظرفیت میز ${table.capacity} نفر است` },
        { status: 400 }
      );
    }

    // بررسی تداخل رزرو
    const conflictingReservation = await prisma.reservation.findFirst({
      where: {
        tableId: data.tableId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        AND: [
          {
            startTime: {
              lt: endTime
            }
          },
          {
            endTime: {
              gt: startTime
            }
          }
        ]
      }
    });

    if (conflictingReservation) {
      return NextResponse.json(
        { success: false, error: 'میز در این زمان قبلاً رزرو شده است' },
        { status: 400 }
      );
    }

    // ایجاد رزرو جدید
    const reservation = await prisma.reservation.create({
      data: {
        tableId: data.tableId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        partySize: parseInt(data.partySize),
        reservationDate: reservationDate,
        startTime: startTime,
        endTime: endTime,
        status: data.status || 'PENDING',
        notes: data.notes || null
      },
      include: {
        table: {
          select: {
            number: true,
            capacity: true,
            location: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: reservation,
      message: 'رزرو با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('خطا در ایجاد رزرو:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در ایجاد رزرو',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}

// PUT /api/reservations - بروزرسانی رزرو
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;
    
    console.log('بروزرسانی رزرو:', { id, updateData });

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه رزرو اجباری است' },
        { status: 400 }
      );
    }

    // بررسی وجود رزرو
    const existingReservation = await prisma.reservation.findUnique({
      where: { id: id },
      include: { table: true }
    });

    if (!existingReservation) {
      return NextResponse.json(
        { success: false, error: 'رزرو یافت نشد' },
        { status: 404 }
      );
    }

    // بررسی امکان تغییر (رزروهای گذشته قابل تغییر نیستند)
    if (existingReservation.reservationDate < new Date() && updateData.reservationDate) {
      return NextResponse.json(
        { success: false, error: 'رزروهای گذشته قابل تغییر نیستند' },
        { status: 400 }
      );
    }

    // بروزرسانی رزرو
    const updatedReservation = await prisma.reservation.update({
      where: { id: id },
      data: {
        ...updateData,
        reservationDate: updateData.reservationDate ? new Date(updateData.reservationDate) : undefined,
        startTime: updateData.startTime ? new Date(updateData.startTime) : undefined,
        endTime: updateData.endTime ? new Date(updateData.endTime) : undefined,
        partySize: updateData.partySize ? parseInt(updateData.partySize) : undefined,
        updatedAt: new Date()
      },
      include: {
        table: {
          select: {
            number: true,
            capacity: true,
            location: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: updatedReservation,
      message: 'رزرو با موفقیت بروزرسانی شد'
    });

  } catch (error) {
    console.error('خطا در بروزرسانی رزرو:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در بروزرسانی رزرو',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/reservations - حذف رزرو
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    console.log('حذف رزرو:', id);

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه رزرو اجباری است' },
        { status: 400 }
      );
    }

    // بررسی وجود رزرو
    const existingReservation = await prisma.reservation.findUnique({
      where: { id: id }
    });

    if (!existingReservation) {
      return NextResponse.json(
        { success: false, error: 'رزرو یافت نشد' },
        { status: 404 }
      );
    }

    // به جای حذف، وضعیت را تغییر می‌دهیم
    const updatedReservation = await prisma.reservation.update({
      where: { id: id },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      data: updatedReservation,
      message: 'رزرو با موفقیت لغو شد'
    });

  } catch (error) {
    console.error('خطا در لغو رزرو:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در لغو رزرو',
        details: error instanceof Error ? error.message : 'خطای نامشخص'
      },
      { status: 500 }
    );
  }
}
