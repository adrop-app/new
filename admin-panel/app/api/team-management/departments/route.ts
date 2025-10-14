// ===============================================
// 🔗 API برای مدیریت بخش‌ها
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import { readDepartments, writeDepartments } from '@/lib/data-storage';

export interface Department {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// GET /api/team-management/departments
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const isActive = searchParams.get('isActive');

    let departments = await readDepartments();
    let filteredDepartments = [...departments];

    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase();
      filteredDepartments = filteredDepartments.filter(dept =>
        dept.name.toLowerCase().includes(searchLower) ||
        dept.description.toLowerCase().includes(searchLower)
      );
    }

    // Filter by active status
    if (isActive !== null && isActive !== undefined) {
      const activeStatus = isActive === 'true';
      filteredDepartments = filteredDepartments.filter(dept =>
        dept.isActive === activeStatus
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredDepartments
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در دریافت بخش‌ها' 
      },
      { status: 500 }
    );
  }
}

// POST /api/team-management/departments
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    
    // Generate new department ID
    const newDeptId = `dept-${Date.now()}`;
    
    // Create new department object
    const newDepartment: Department = {
      id: newDeptId,
      name: data.name,
      description: data.description,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const departments = await readDepartments();
    departments.push(newDepartment);
    await writeDepartments(departments);

    return NextResponse.json({
      success: true,
      data: newDepartment,
      message: 'بخش جدید با موفقیت ایجاد شد'
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در ایجاد بخش جدید' 
      },
      { status: 500 }
    );
  }
}

// PUT /api/team-management/departments/[id]
export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه بخش الزامی است' },
        { status: 400 }
      );
    }

    const departments = await readDepartments();
    const deptIndex = departments.findIndex(dept => dept.id === id);
    
    if (deptIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'بخش یافت نشد' },
        { status: 404 }
      );
    }

    // Update department
    departments[deptIndex] = {
      ...departments[deptIndex],
      ...data,
      id,
      updatedAt: new Date()
    };

    await writeDepartments(departments);

    return NextResponse.json({
      success: true,
      data: departments[deptIndex]
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در بروزرسانی بخش' 
      },
      { status: 500 }
    );
  }
}

// DELETE /api/team-management/departments/[id]
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه بخش الزامی است' },
        { status: 400 }
      );
    }

    const departments = await readDepartments();
    const deptIndex = departments.findIndex(dept => dept.id === id);
    
    if (deptIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'بخش یافت نشد' },
        { status: 404 }
      );
    }

    // Remove department
    const deletedDepartment = departments.splice(deptIndex, 1)[0];
    await writeDepartments(departments);

    return NextResponse.json({
      success: true,
      data: deletedDepartment,
      message: 'بخش با موفقیت حذف شد'
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در حذف بخش' 
      },
      { status: 500 }
    );
  }
}
