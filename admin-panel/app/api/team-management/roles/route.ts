// ===============================================
// 🔗 API برای مدیریت نقش‌ها
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import type { Role, RoleForm } from '@/types/team-management';
import { readRoles, writeRoles } from '@/lib/data-storage';

// GET /api/team-management/roles
export async function GET(req: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const department = searchParams.get('department');
    const isActive = searchParams.get('isActive');

    let filteredRoles = await readRoles();

    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase();
      filteredRoles = filteredRoles.filter(role =>
        role.name.toLowerCase().includes(searchLower) ||
        role.department.toLowerCase().includes(searchLower) ||
        role.description.toLowerCase().includes(searchLower)
      );
    }

    // Filter by department
    if (department && department !== 'all') {
      filteredRoles = filteredRoles.filter(role =>
        role.department === department
      );
    }

    // Filter by active status
    if (isActive !== null && isActive !== undefined) {
      const activeStatus = isActive === 'true';
      filteredRoles = filteredRoles.filter(role =>
        role.isActive === activeStatus
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredRoles
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در دریافت نقش‌ها' 
      },
      { status: 500 }
    );
  }
}

// POST /api/team-management/roles
export async function POST(req: NextRequest) {
  try {
    const data: RoleForm = await req.json();
    
    // Generate new role ID
    const newRoleId = `role-${Date.now()}`;
    
    // Create new role object
    const newRole: Role = {
      id: newRoleId,
      name: data.name,
      department: data.department,
      description: data.description,
      permissions: data.permissions,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentRoles = await readRoles();
    currentRoles.push(newRole);
    await writeRoles(currentRoles);

    return NextResponse.json({
      success: true,
      data: newRole,
      message: 'نقش جدید با موفقیت ایجاد شد'
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در ایجاد نقش جدید' 
      },
      { status: 500 }
    );
  }
}

// PUT /api/team-management/roles
export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه نقش الزامی است' },
        { status: 400 }
      );
    }

    const currentRoles = await readRoles();
    const roleIndex = currentRoles.findIndex(role => role.id === id);
    
    if (roleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'نقش یافت نشد' },
        { status: 404 }
      );
    }

    // Update role
    currentRoles[roleIndex] = {
      ...currentRoles[roleIndex],
      ...data,
      id,
      updatedAt: new Date()
    };

    // Save to file
    await writeRoles(currentRoles);

    return NextResponse.json({
      success: true,
      data: currentRoles[roleIndex]
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در بروزرسانی نقش' 
      },
      { status: 500 }
    );
  }
}

// DELETE /api/team-management/roles
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه نقش الزامی است' },
        { status: 400 }
      );
    }

    const currentRoles = await readRoles();
    const roleIndex = currentRoles.findIndex(role => role.id === id);
    
    if (roleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'نقش یافت نشد' },
        { status: 404 }
      );
    }

    // Remove role
    const deletedRole = currentRoles.splice(roleIndex, 1)[0];
    
    // Save to file
    await writeRoles(currentRoles);

    return NextResponse.json({
      success: true,
      data: deletedRole,
      message: 'نقش با موفقیت حذف شد'
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در حذف نقش' 
      },
      { status: 500 }
    );
  }
}
