// ===============================================
// 🔗 API برای مدیریت عضو خاص تیم
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import type { Personnel } from '@/types/team-management';

// Simple mock data - synchronized with main route
const mockMembers: Personnel[] = [
  {
    id: 'member-001',
    personalInfo: {
      firstName: 'علی',
      lastName: 'احمدی',
      nationalId: '1234567890',
      email: 'ali.ahmadi@example.com',
      phone: '09123456789',
      avatar: undefined,
      address: 'تهران، خیابان ولیعصر، پلاک 123',
      emergencyContact: {
        name: 'مریم احمدی',
        phone: '09123456788',
        relation: 'همسر'
      },
      birthDate: new Date('1990-01-01')
    },
    workInfo: {
      employeeCode: '1000',
      department: 'آشپزخانه',
      position: 'سرآشپز',
      hireDate: new Date('2023-01-01'),
      salary: 15000000,
      workType: 'full-time'
    },
    documents: {},
    roleId: 'role-001',
    status: 'active',
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date(),
    username: 'ali_chef',
    email: 'ali.ahmadi@example.com',
    roles: ['role-001']
  },
  {
    id: 'member-002', 
    personalInfo: {
      firstName: 'سارا',
      lastName: 'محمدی',
      nationalId: '1234567891',
      email: 'sara.mohammadi@example.com',
      phone: '09123456790',
      avatar: undefined,
      address: 'تهران، خیابان آزادی، پلاک 456',
      emergencyContact: {
        name: 'احمد محمدی',
        phone: '09123456791',
        relation: 'پدر'
      },
      birthDate: new Date('1992-05-15')
    },
    workInfo: {
      employeeCode: '1001',
      department: 'صندوق',
      position: 'صندوقدار',
      hireDate: new Date('2023-02-01'),
      salary: 12000000,
      workType: 'full-time'
    },
    documents: {},
    roleId: 'role-002',
    status: 'active',
    createdAt: new Date('2023-02-01'),
    updatedAt: new Date(),
    username: 'sara_cashier',
    email: 'sara.mohammadi@example.com',
    roles: ['role-002']
  },
  {
    id: 'member-003',
    personalInfo: {
      firstName: 'محمد',
      lastName: 'کریمی',
      nationalId: '1234567892',
      email: 'mohammad.karimi@example.com',
      phone: '09123456792',
      avatar: undefined,
      address: 'تهران، خیابان فردوسی، پلاک 789',
      emergencyContact: {
        name: 'فاطمه کریمی',
        phone: '09123456793',
        relation: 'همسر'
      },
      birthDate: new Date('1988-03-20')
    },
    workInfo: {
      employeeCode: '1002',
      department: 'گارسون',
      position: 'سرگارسون',
      hireDate: new Date('2023-04-01'),
      salary: 10000000,
      workType: 'full-time'
    },
    documents: {},
    roleId: 'role-003',
    status: 'active',
    createdAt: new Date('2023-04-01'),
    updatedAt: new Date(),
    username: 'mohammad_waiter',
    email: 'mohammad.karimi@example.com',
    roles: ['role-003']
  },
  {
    id: 'member-004',
    personalInfo: {
      firstName: 'زهرا',
      lastName: 'حسینی',
      nationalId: '1234567893',
      email: 'zahra.hosseini@example.com',
      phone: '09123456794',
      avatar: undefined,
      address: 'تهران، خیابان انقلاب، پلاک 321',
      emergencyContact: {
        name: 'حسن حسینی',
        phone: '09123456795',
        relation: 'پدر'
      },
      birthDate: new Date('1995-07-10')
    },
    workInfo: {
      employeeCode: '1003',
      department: 'مدیریت',
      position: 'مدیر شیفت',
      hireDate: new Date('2023-05-01'),
      salary: 18000000,
      workType: 'full-time'
    },
    documents: {},
    roleId: 'role-004',
    status: 'active',
    createdAt: new Date('2023-05-01'),
    updatedAt: new Date(),
    username: 'zahra_manager',
    email: 'zahra.hosseini@example.com',
    roles: ['role-004']
  },
  {
    id: 'member-005',
    personalInfo: {
      firstName: 'حسن',
      lastName: 'رضایی',
      nationalId: '1234567894',
      email: 'hassan.rezaei@example.com',
      phone: '09123456796',
      avatar: undefined,
      address: 'تهران، خیابان کریمخان، پلاک 654',
      emergencyContact: {
        name: 'مریم رضایی',
        phone: '09123456797',
        relation: 'مادر'
      },
      birthDate: new Date('1993-11-25')
    },
    workInfo: {
      employeeCode: '1004',
      department: 'نظافت',
      position: 'نظافتچی',
      hireDate: new Date('2023-06-01'),
      salary: 8000000,
      workType: 'part-time'
    },
    documents: {},
    roleId: 'role-005',
    status: 'active',
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date(),
    username: 'hassan_cleaner',
    email: 'hassan.rezaei@example.com',
    roles: ['role-005']
  }
];

// GET /api/team-management/members/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const member = mockMembers.find(member => member.id === id);
    
    if (!member) {
      return NextResponse.json(
        { success: false, error: 'پرسنل یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: member
    });

  } catch (error) {
    console.error('Error fetching member:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در دریافت اطلاعات پرسنل' 
      },
      { status: 500 }
    );
  }
}

// PUT /api/team-management/members/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const data = await req.json();

    const memberIndex = mockMembers.findIndex(member => member.id === id);
    
    if (memberIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'پرسنل یافت نشد' },
        { status: 404 }
      );
    }

    // Update member
    mockMembers[memberIndex] = {
      ...mockMembers[memberIndex],
      ...data,
      updatedAt: new Date()
    };

    return NextResponse.json({
      success: true,
      data: mockMembers[memberIndex],
      message: 'اطلاعات پرسنل به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating member:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در به‌روزرسانی پرسنل' 
      },
      { status: 500 }
    );
  }
}

// DELETE /api/team-management/members/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه عضو الزامی است' },
        { status: 400 }
      );
    }

    const memberIndex = mockMembers.findIndex(member => member.id === id);
    
    if (memberIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'پرسنل یافت نشد' },
        { status: 404 }
      );
    }

    // Remove member
    const deletedMember = mockMembers.splice(memberIndex, 1)[0];

    console.log('✅ Member deleted successfully:', { 
      id: deletedMember.id, 
      name: `${deletedMember.personalInfo.firstName} ${deletedMember.personalInfo.lastName}` 
    });

    return NextResponse.json({
      success: true,
      data: deletedMember,
      message: 'پرسنل با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('❌ Error deleting member:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'خطا در حذف پرسنل' 
      },
      { status: 500 }
    );
  }
}
