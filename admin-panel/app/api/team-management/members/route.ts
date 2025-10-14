// ===============================================
// 🔗 API برای مدیریت اعضای تیم
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import type { Personnel } from '@/types/team-management';
import bcrypt from 'bcryptjs';
import { readMembers, writeMembers } from '@/lib/data-storage';

// Helper function to validate duplicate data
function validateUniqueData(data: any, excludeId?: string): string[] {
  const errors: string[] = [];
  const mockMembers = readMembers(); // Read from file

  // Check national ID
  if (data.personalInfo?.nationalId) {
    const existingNationalId = mockMembers.find(member => 
      member.id !== excludeId && 
      member.personalInfo.nationalId === data.personalInfo.nationalId
    );
    if (existingNationalId) {
      errors.push('کد ملی تکراری است');
    }
  }

  // Check phone number
  if (data.personalInfo?.phone) {
    const existingPhone = mockMembers.find(member => 
      member.id !== excludeId && 
      member.personalInfo.phone === data.personalInfo.phone
    );
    if (existingPhone) {
      errors.push('شماره موبایل تکراری است');
    }
  }

  // Check username
  if (data.username) {
    const existingUsername = mockMembers.find(member => 
      member.id !== excludeId && 
      member.username === data.username
    );
    if (existingUsername) {
      errors.push('نام کاربری تکراری است');
    }
  }
  return errors;
}

// Helper function to create user account
async function createUserAccount(userData: {
  username: string;
  password: string;
  email: string;
  personnelId: string;
  roleId?: string;
}) {
  // Hash password
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  
  // Here you would typically save to database
  // For now, we'll just simulate the process
  return {
    id: `user-${Date.now()}`,
    username: userData.username,
    password: hashedPassword,
    email: userData.email,
    personnelId: userData.personnelId,
    roleId: userData.roleId,
    isActive: true,
    createdAt: new Date()
  };
}

// Mock members data - داده‌ها حالا در فایل ذخیره می‌شوند
// const mockMembers: Personnel[] = []; // حذف شد

// GET /api/team-management/members
export async function GET(req: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const department = searchParams.get('department');
    const status = searchParams.get('status');

    let filteredMembers = [...readMembers()]; // Read from file

    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase();
      filteredMembers = filteredMembers.filter(member =>
        member.personalInfo.firstName.toLowerCase().includes(searchLower) ||
        member.personalInfo.lastName.toLowerCase().includes(searchLower) ||
        member.personalInfo.phone.includes(search) ||
        (member.personalInfo.email && member.personalInfo.email.toLowerCase().includes(searchLower))
      );
    }

    // Filter by department
    if (department && department !== 'all') {
      filteredMembers = filteredMembers.filter(member =>
        member.workInfo.department === department
      );
    }

    // Filter by status
    if (status && status !== 'all') {
      filteredMembers = filteredMembers.filter(member =>
        member.status === status
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredMembers
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در دریافت اطلاعات پرسنل' 
      },
      { status: 500 }
    );
  }
}

// Generate employee code starting from 1000 (reset for empty database)
let nextEmployeeCode = 1000;

// POST /api/team-management/members
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    
    // Validate unique data
    const validationErrors = validateUniqueData(data);
    if (validationErrors.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'خطا در اعتبارسنجی', 
          details: validationErrors 
        },
        { status: 400 }
      );
    }
    
    // Generate new member ID
    const newMemberId = `member-${Date.now()}`;
    
    // Generate sequential employee code
    const employeeCode = `${nextEmployeeCode}`;
    nextEmployeeCode++;
    
    // Create user account if username and password provided
    if (data.username && data.password) {
      const userAccount = await createUserAccount({
        username: data.username,
        password: data.password,
        email: data.personalInfo.email,
        personnelId: newMemberId,
        roleId: data.roleId
      });
      
      console.log('✅ User account created:', { 
        username: userAccount.username, 
        personnelId: userAccount.personnelId 
      });
    }
    
    // Create new member object
    const newMember: Personnel = {
      id: newMemberId,
      personalInfo: data.personalInfo,
      workInfo: {
        employeeCode: employeeCode,
        department: data.workInfo?.department || '',
        position: data.workInfo?.position || '',
        hireDate: new Date(),
        salary: data.workInfo?.salary || 0,
        workType: data.workInfo?.workType || 'full-time'
      },
      documents: data.documents || {},
      roleId: data.roleId,
      status: data.status || 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
      username: data.username || `user-${Date.now()}`,
      email: data.personalInfo.email,
      roles: data.roleId ? [data.roleId] : []
    };

    // Add to file storage
    const currentMembers = readMembers();
    currentMembers.push(newMember);
    writeMembers(currentMembers);

    return NextResponse.json({
      success: true,
      data: newMember,
      message: 'پرسنل جدید با موفقیت اضافه شد'
    });

  } catch (error) {
    console.error('Error creating team member:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در ایجاد پرسنل جدید' 
      },
      { status: 500 }
    );
  }
}

// PUT /api/team-management/members/[id]
export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه عضو الزامی است' },
        { status: 400 }
      );
    }

    const currentMembers = readMembers();
    const memberIndex = currentMembers.findIndex(member => member.id === id);
    
    if (memberIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'عضو یافت نشد' },
        { status: 404 }
      );
    }

    // Update member
    currentMembers[memberIndex] = {
      ...currentMembers[memberIndex],
      ...data,
      id,
      updatedAt: new Date()
    };

    // Save to file
    writeMembers(currentMembers);

    return NextResponse.json({
      success: true,
      data: currentMembers[memberIndex]
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در بروزرسانی پرسنل' 
      },
      { status: 500 }
    );
  }
}

// DELETE /api/team-management/members/[id]
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه عضو الزامی است' },
        { status: 400 }
      );
    }

    const currentMembers = readMembers();
    const memberIndex = currentMembers.findIndex(member => member.id === id);
    
    if (memberIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'عضو یافت نشد' },
        { status: 404 }
      );
    }

    // Remove member
    const deletedMember = currentMembers.splice(memberIndex, 1)[0];
    
    // Save to file
    writeMembers(currentMembers);

    return NextResponse.json({
      success: true,
      data: deletedMember,
      message: 'عضو با موفقیت حذف شد'
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در حذف پرسنل' 
      },
      { status: 500 }
    );
  }
}