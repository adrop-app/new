// ===============================================
// 🔗 API برای مدیریت شیفت‌ها
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import type { ShiftSchedule, ShiftScheduleForm } from '@/types/team-management';

// Mock data for development
const mockSchedules: ShiftSchedule[] = [
  {
    id: 'sch1',
    employeeId: '1',
    date: new Date('2024-08-25'),
    startTime: '08:00',
    endTime: '16:00',
    break: '12:00-13:00',
    notes: 'شیفت صبح'
  },
  {
    id: 'sch2',
    employeeId: '2',
    date: new Date('2024-08-25'),
    startTime: '16:00',
    endTime: '24:00',
    break: '20:00-20:30',
    notes: 'شیفت عصر'
  }
];

// GET - دریافت لیست شیفت‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const date = searchParams.get('date');
    const type = searchParams.get('type');

    let filteredSchedules = mockSchedules;

    // Filter by employee ID
    if (employeeId) {
      filteredSchedules = filteredSchedules.filter(
        schedule => schedule.employeeId === employeeId
      );
    }

    // Filter by date
    if (date) {
      const filterDate = new Date(date);
      filteredSchedules = filteredSchedules.filter(
        schedule => schedule.date.toDateString() === filterDate.toDateString()
      );
    }

    // Filter by type
    if (type) {
      filteredSchedules = filteredSchedules.filter(
        schedule => schedule.type === type
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredSchedules,
      total: filteredSchedules.length
    });
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت شیفت‌ها' },
      { status: 500 }
    );
  }
}

// POST - ایجاد شیفت جدید
export async function POST(request: NextRequest) {
  try {
    const data: ShiftScheduleForm = await request.json();

    const newSchedule: ShiftSchedule = {
      id: `sch${Date.now()}`,
      employeeId: data.employeeId,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      break: data.break,
      notes: data.notes
    };

    mockSchedules.push(newSchedule);

    return NextResponse.json({
      success: true,
      data: newSchedule,
      message: 'شیفت با موفقیت ایجاد شد'
    });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد شیفت' },
      { status: 500 }
    );
  }
}

// PUT - ویرایش شیفت
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;

    const scheduleIndex = mockSchedules.findIndex(s => s.id === id);
    
    if (scheduleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'شیفت یافت نشد' },
        { status: 404 }
      );
    }

    mockSchedules[scheduleIndex] = {
      ...mockSchedules[scheduleIndex],
      ...updateData
    };

    return NextResponse.json({
      success: true,
      data: mockSchedules[scheduleIndex],
      message: 'شیفت با موفقیت ویرایش شد'
    });
  } catch (error) {
    console.error('Error updating schedule:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ویرایش شیفت' },
      { status: 500 }
    );
  }
}

// DELETE - حذف شیفت
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه شیفت الزامی است' },
        { status: 400 }
      );
    }

    const scheduleIndex = mockSchedules.findIndex(s => s.id === id);
    
    if (scheduleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'شیفت یافت نشد' },
        { status: 404 }
      );
    }

    mockSchedules.splice(scheduleIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'شیفت با موفقیت حذف شد'
    });
  } catch (error) {
    console.error('Error deleting schedule:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در حذف شیفت' },
      { status: 500 }
    );
  }
}
