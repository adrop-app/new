// ===============================================
// 🏢 API مدیریت بخش‌ها - عملیات تکی
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import { readDepartments, writeDepartments } from '@/lib/data-storage';

// Department interface
interface Department {
  id: string;
  name: string;
  description: string;
  managerId?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// GET - دریافت یک بخش
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const departments = await readDepartments();
    const department = departments.find(dept => dept.id === id);
    
    if (!department) {
      return NextResponse.json(
        { error: 'بخش یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: department
    });

  } catch (error) {
    console.error('خطا در دریافت بخش:', error);
    return NextResponse.json(
      { error: 'خطای سرور داخلی' },
      { status: 500 }
    );
  }
}

// PUT - بروزرسانی بخش
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const departments = await readDepartments();
    const departmentIndex = departments.findIndex(dept => dept.id === id);
    
    if (departmentIndex === -1) {
      return NextResponse.json(
        { error: 'بخش یافت نشد' },
        { status: 404 }
      );
    }

    // بروزرسانی بخش
    const updatedDepartment = {
      ...departments[departmentIndex],
      ...body,
      id, // اطمینان از عدم تغییر ID
      updatedAt: new Date()
    };

    departments[departmentIndex] = updatedDepartment;
    await writeDepartments(departments);

    return NextResponse.json({
      success: true,
      data: updatedDepartment,
      message: 'بخش با موفقیت بروزرسانی شد'
    });

  } catch (error) {
    console.error('خطا در بروزرسانی بخش:', error);
    return NextResponse.json(
      { error: 'خطای سرور داخلی' },
      { status: 500 }
    );
  }
}

// DELETE - حذف بخش
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const departments = await readDepartments();
    const departmentIndex = departments.findIndex(dept => dept.id === id);
    
    if (departmentIndex === -1) {
      return NextResponse.json(
        { error: 'بخش یافت نشد' },
        { status: 404 }
      );
    }

    // حذف بخش
    const deletedDepartment = departments.splice(departmentIndex, 1)[0];
    await writeDepartments(departments);

    return NextResponse.json({
      success: true,
      data: deletedDepartment,
      message: 'بخش با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('خطا در حذف بخش:', error);
    return NextResponse.json(
      { error: 'خطای سرور داخلی' },
      { status: 500 }
    );
  }
}
