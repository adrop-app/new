import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import moment from 'moment-jalaali'

// تنظیم moment-jalaali
moment.loadPersian({ usePersianDigits: false, dialect: 'persian-modern' })

// زمان‌های کاری رستوران
const RESTAURANT_HOURS = {
  start: 10, // 10:00 AM
  end: 23,   // 11:00 PM
  intervalMinutes: 30
}

// تولید اسلات‌های زمانی در بازه کاری
function generateTimeSlots(): string[] {
  const slots: string[] = []
  for (let hour = RESTAURANT_HOURS.start; hour <= RESTAURANT_HOURS.end; hour++) {
    for (let minute = 0; minute < 60; minute += RESTAURANT_HOURS.intervalMinutes) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      slots.push(time)
    }
  }
  return slots
}

// تبدیل تاریخ شمسی + زمان به Date میلادی
function convertPersianToGregorian(persianDate: string, time: string = '00:00'): Date {
  try {
    const m = moment(persianDate + ' ' + time, 'jYYYY/jMM/jDD HH:mm')
    return m.toDate()
  } catch (e) {
    // fallback ساده در صورت خطا
    const [jy, jm, jd] = persianDate.split('/').map(Number)
    const [hh, mm] = time.split(':').map(Number)
    const gy = jy > 1400 ? jy - 621 : jy
    return new Date(gy, jm - 1, jd, hh, mm)
  }
}

function setTimeOnDate(date: Date, time: string): Date {
  const [hh, mm] = time.split(':').map(Number)
  const d = new Date(date)
  d.setHours(hh, mm, 0, 0)
  return d
}

function rangesOverlap(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && aEnd > bStart
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const persianDate = url.searchParams.get('date')
    const startTime = url.searchParams.get('time')
    const endTime = url.searchParams.get('endTime')
    const partySize = parseInt(url.searchParams.get('partySize') || '1')

    if (!persianDate) {
      return NextResponse.json({ error: 'تاریخ الزامی است' }, { status: 400 })
    }

    // اگر زمان شروع و پایان مشخص شده، چک availability برای آن بازه زمانی
    if (startTime && endTime) {
      const requestStart = convertPersianToGregorian(persianDate, startTime)
      const requestEnd = convertPersianToGregorian(persianDate, endTime)

      // دریافت میزهای فعال با ظرفیت کافی
      const tables = await prisma.table.findMany({
        where: {
          isActive: true,
          capacity: { gte: partySize },
        },
        orderBy: [{ number: 'asc' }],
        select: { id: true, number: true, capacity: true, isActive: true }
      })

      if (!tables.length) {
        return NextResponse.json({ success: true, data: [], message: 'هیچ میزی برای این تعداد نفرات موجود نیست' })
      }

      // دریافت رزروهای تایید شده یا در انتظار تایید در آن بازه زمانی
      const conflicts = await prisma.reservation.findMany({
        where: {
          status: { in: ['PENDING', 'CONFIRMED'] },
          AND: [
            { startTime: { lt: requestEnd } },
            { endTime: { gt: requestStart } },
          ]
        },
        select: { tableId: true }
      })

      const conflictTableIds = new Set(conflicts.map(c => c.tableId))
      const availableTableIds = tables
        .filter(t => !conflictTableIds.has(t.id))
        .map(t => t.id)

      console.log('🔍 Availability check:', {
        persianDate,
        startTime,
        endTime,
        totalTables: tables.length,
        conflictTables: conflictTableIds.size,
        availableTableIds
      })

      return NextResponse.json({
        success: true,
        data: [{
          time: startTime,
          endTime: endTime,
          available: availableTableIds.length > 0,
          tableIds: availableTableIds,
          availableTablesCount: availableTableIds.length,
        }],
        message: `${availableTableIds.length} میز برای این زمان موجود است`
      })
    }

    // اگر زمان مشخص نشده، همه time slots را برگردان (legacy behavior)
    const duration = parseInt(url.searchParams.get('duration') || '120') // دقیقه
    const startOfDay = convertPersianToGregorian(persianDate, '00:00')
    const endOfDay = convertPersianToGregorian(persianDate, '23:59')

    // دریافت میزهای فعال با ظرفیت کافی
    const tables = await prisma.table.findMany({
      where: {
        isActive: true,
        capacity: { gte: partySize },
      },
      orderBy: [{ number: 'asc' }],
      select: { id: true, capacity: true, isActive: true }
    })

    if (!tables.length) {
      return NextResponse.json({ success: true, data: [], message: 'هیچ میزی ثبت نشده است' })
    }

    // دریافت رزروهای دارای تداخل در همان روز (برای همه میزها)
    const reservations = await prisma.reservation.findMany({
      where: {
        status: { in: ['PENDING', 'CONFIRMED'] },
        AND: [
          { startTime: { lt: endOfDay } },
          { endTime: { gt: startOfDay } },
        ]
      },
      select: { tableId: true, startTime: true, endTime: true }
    })

    // نگاشت رزروها بر اساس میز برای سرعت بیشتر در چک تداخل
    const reservationsByTable = new Map<string, { startTime: Date; endTime: Date }[]>()
    for (const r of reservations) {
      const arr = reservationsByTable.get(r.tableId) || []
      arr.push({ startTime: r.startTime, endTime: r.endTime })
      reservationsByTable.set(r.tableId, arr)
    }

    // تولید اسلات‌ها و محاسبه میزهای آزاد برای هر اسلات
    const allTimeSlots = generateTimeSlots()
    const availableSlots: Array<{ time: string; available: boolean; tableIds: string[]; availableTablesCount: number }> = []

    for (const time of allTimeSlots) {
      const slotStart = setTimeOnDate(startOfDay, time)
      const slotEnd = new Date(slotStart.getTime() + duration * 60 * 1000)

      const availableTableIds: string[] = []
      for (const t of tables) {
        const conflicts = reservationsByTable.get(t.id) || []
        const hasConflict = conflicts.some(c => rangesOverlap(slotStart, slotEnd, c.startTime, c.endTime))
        if (!hasConflict) availableTableIds.push(t.id)
      }

      availableSlots.push({
        time,
        available: availableTableIds.length > 0,
        tableIds: availableTableIds,
        availableTablesCount: availableTableIds.length,
      })
    }

    return NextResponse.json({ success: true, data: availableSlots, message: 'زمان‌های موجود بازیابی شد' })
  } catch (error) {
    console.error('خطا در دریافت زمان‌های موجود:', error)
    return NextResponse.json({ error: 'خطای داخلی سرور' }, { status: 500 })
  }
}

// دریافت زمان‌های خالی برای میز خاص (در صورت نیاز به استفاده آتی). فعلاً لاجیک را به پایگاه‌داده متصل می‌کنیم.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date: persianDate, tableId, duration = 120 } = body || {}

    if (!persianDate || !tableId) {
      return NextResponse.json({ error: 'تاریخ و شناسه میز الزامی است' }, { status: 400 })
    }

    const startOfDay = convertPersianToGregorian(persianDate, '00:00')
    const allTimeSlots = generateTimeSlots()

    // رزروهای میز موردنظر در آن روز
    const conflicts = await prisma.reservation.findMany({
      where: {
        tableId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        startTime: { lt: convertPersianToGregorian(persianDate, '23:59') },
        endTime: { gt: startOfDay },
      },
      select: { startTime: true, endTime: true }
    })

    const result: Array<{ time: string; endTime: string; duration: number }> = []
    for (const time of allTimeSlots) {
      const slotStart = setTimeOnDate(startOfDay, time)
      const slotEnd = new Date(slotStart.getTime() + duration * 60 * 1000)
      const hasConflict = conflicts.some(c => rangesOverlap(slotStart, slotEnd, c.startTime, c.endTime))
      if (!hasConflict) {
        const endH = slotEnd.getHours().toString().padStart(2, '0')
        const endM = slotEnd.getMinutes().toString().padStart(2, '0')
        result.push({ time, endTime: `${endH}:${endM}`, duration })
      }
    }

    return NextResponse.json({ success: true, data: result, message: 'زمان‌های خالی میز بازیابی شد' })
  } catch (error) {
    console.error('خطا در دریافت زمان‌های خالی میز:', error)
    return NextResponse.json({ error: 'خطای داخلی سرور' }, { status: 500 })
  }
}
