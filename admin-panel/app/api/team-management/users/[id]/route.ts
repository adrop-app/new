// ===============================================
import { NextRequest, NextResponse } from 'next/server';
import type { Personnel as SystemUser } from '@/types/team-management';

const mockUsers: SystemUser[] = [
  {
    id: '1',
    personalInfo: {
      firstName: 'مدیر',
      lastName: 'سیستم',
      nationalId: '1234567890',
  birthDate: new Date('1985-01-01'),
      address: 'تهران',
      phone: '09123456789',
      emergencyContact: {
        name: 'همسر',
        relation: 'spouse',
        phone: '09123456788'
      },
      avatar: ''
    },
    workInfo: {
      employeeCode: 'EMP001',
      position: 'مدیر کل',
      department: 'management',
  hireDate: new Date('2023-01-01'),
      salary: 25000000,
      workType: 'full-time'
    },
    documents: {
      resume: ''
    },
    status: 'active',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-08-24'),
    username: 'admin',
    email: 'admin@restaurant.com',
    roles: ['admin']
  },
  {
    id: '2',
    personalInfo: {
      firstName: 'مجید',
      lastName: 'احمدی',
      nationalId: '1234567891',
  birthDate: new Date('1990-01-01'),
      address: 'تهران',
      phone: '09123456780',
      emergencyContact: {
        name: 'پدر',
        relation: 'father',
        phone: '09123456781'
      },
      avatar: ''
    },
    workInfo: {
      employeeCode: 'EMP002',
      position: 'سرآشپز',
      department: 'kitchen',
      hireDate: new Date('2023-02-01'),
      salary: 18000000,
      workType: 'full-time'
    },
    documents: {
      resume: ''
    },
    status: 'active',
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-08-24'),
    username: 'chef_majid',
    email: 'majid@restaurant.com',
    roles: ['kitchen_chef']
  }
];
// ...existing code...

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    // Find user by ID
    const user = mockUsers.find(u => u.id === id);
    if (!user) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'کاربر پیدا نشد',
          code: 'USER_NOT_FOUND'
        },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      data: user,
      message: 'کاربر با موفقیت دریافت شد'
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({
      success: false,
      error: 'خطا در دریافت کاربر',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    }, { status: 500 });
  }



}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    // Find user index
    const userIndex = mockUsers.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'کاربر پیدا نشد',
          code: 'USER_NOT_FOUND'
        },
        { status: 404 }
      );
  }
    // Check for duplicate username/email/employeeCode (exclude current user)
    if (body.username || body.email || body.employeeCode) {
      const existingUser = mockUsers.find(user => 
        user.id !== id && (
          (body.username && user.username === body.username) ||
          (body.email && user.email === body.email) ||
          (body.workInfo?.employeeCode && user.workInfo?.employeeCode === body.workInfo.employeeCode)
        )
      );
      if (existingUser) {
        return NextResponse.json(
          {
            success: false,
            error: 'نام کاربری، ایمیل یا کد پرسنلی قبلاً ثبت شده است',
            code: 'USER_EXISTS'
          },
          { status: 409 }
        );
      }
    }
    // Update user
    const updatedUser: SystemUser = {
      ...mockUsers[userIndex],
      ...body,
      id, // Ensure ID doesn't change
      updatedAt: new Date()
    };
    mockUsers[userIndex] = updatedUser;
    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: 'کاربر با موفقیت به‌روزرسانی شد'
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({
      success: false,
      error: 'خطا در به‌روزرسانی کاربر',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // Find user index
    const userIndex = mockUsers.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'کاربر پیدا نشد',
          code: 'USER_NOT_FOUND'
        },
        { status: 404 }
      );
    }

    // Check if user can be deleted (e.g., not admin user)
    const user = mockUsers[userIndex];
  if ((user.roles?.includes('admin')) && mockUsers.filter(u => u.roles?.includes('admin')).length === 1) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'نمی‌توان آخرین مدیر سیستم را حذف کرد',
          code: 'CANNOT_DELETE_LAST_ADMIN'
        },
        { status: 409 }
      );
    }

  // Remove user
    // (در اینجا حذف واقعی از mockUsers انجام نمی‌شود چون آرایه ثابت است)
    return NextResponse.json({ success: true, message: 'کاربر با موفقیت حذف شد' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({
      success: false,
      error: 'خطا در حذف کاربر',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    }, { status: 500 });
  }
}
