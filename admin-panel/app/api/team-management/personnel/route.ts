// ===============================================
// 🔗 API برای مدیریت پرسنل
// ===============================================

import { NextRequest, NextResponse } from 'next/server';
import type { Personnel, PersonnelForm } from '@/types/team-management';

// Mock data for development
let mockPersonnel: Personnel[] = [
  {
    id: '1',
    personalInfo: {
      firstName: 'علی',
      lastName: 'احمدی',
      nationalId: '1234567890',
      email: 'ali@example.com',
      phone: '09123456789',
      address: 'تهران، خیابان ولیعصر',
      emergencyContact: {
        name: 'مریم احمدی',
        phone: '09987654321',
        relation: 'همسر'
      },
      birthDate: new Date('1990-01-01'),
      avatar: ''
    },
    workInfo: {
      employeeCode: 'EMP001',
      department: 'صندوق',
      position: 'صندوقدار',
      hireDate: new Date('2024-01-01'),
      salary: 15000000,
      workType: 'full-time'
    },
    documents: {},
    roleId: '1',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    personalInfo: {
      firstName: 'فاطمه',
      lastName: 'محمدی',
      nationalId: '0987654321',
      email: 'fateme@example.com',
      phone: '09876543210',
      address: 'تهران، خیابان انقلاب',
      emergencyContact: {
        name: 'حسن محمدی',
        phone: '09876543211',
        relation: 'پدر'
      },
      birthDate: new Date('1992-05-15'),
      avatar: ''
    },
    workInfo: {
      employeeCode: 'EMP002',
      department: 'آشپزخانه',
      position: 'آشپز',
      hireDate: new Date('2024-02-01'),
      salary: 12000000,
      workType: 'full-time'
    },
    documents: {},
    roleId: '2',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const department = searchParams.get('department');
    const status = searchParams.get('status');
    const role = searchParams.get('role');

    let filteredPersonnel = [...mockPersonnel];

    // Apply filters
    if (search) {
      filteredPersonnel = filteredPersonnel.filter(person => 
        `${person.personalInfo.firstName} ${person.personalInfo.lastName}`.toLowerCase()
          .includes(search.toLowerCase()) ||
        person.workInfo.employeeCode.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (department) {
      filteredPersonnel = filteredPersonnel.filter(person => 
        person.workInfo.department === department
      );
    }

    if (status) {
      filteredPersonnel = filteredPersonnel.filter(person => 
        person.status === status
      );
    }

    if (role) {
      filteredPersonnel = filteredPersonnel.filter(person => 
        person.roleId === role
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredPersonnel
    });
  } catch (error) {
    console.error('Error fetching personnel:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت لیست پرسنل' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data: PersonnelForm = await request.json();

    // Generate employee code
    const employeeCode = `EMP${(mockPersonnel.length + 1).toString().padStart(3, '0')}`;

    // Generate new personnel
    const newPersonnel: Personnel = {
      id: Math.random().toString(36).substr(2, 9),
      personalInfo: {
        ...data.personalInfo,
        avatar: ''
      },
      workInfo: {
        ...data.workInfo,
        employeeCode
      },
      documents: data.documents || {},
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockPersonnel.push(newPersonnel);

    return NextResponse.json({
      success: true,
      data: newPersonnel,
      message: 'پرسنل جدید با موفقیت اضافه شد'
    });
  } catch (error) {
    console.error('Error creating personnel:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد پرسنل جدید' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const data: Personnel = await request.json();
    const index = mockPersonnel.findIndex(person => person.id === data.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, error: 'پرسنل پیدا نشد' },
        { status: 404 }
      );
    }

    mockPersonnel[index] = {
      ...data,
      updatedAt: new Date()
    };

    return NextResponse.json({
      success: true,
      data: mockPersonnel[index],
      message: 'اطلاعات پرسنل با موفقیت بروزرسانی شد'
    });
  } catch (error) {
    console.error('Error updating personnel:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در بروزرسانی اطلاعات پرسنل' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه پرسنل الزامی است' },
        { status: 400 }
      );
    }

    const index = mockPersonnel.findIndex(person => person.id === id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, error: 'پرسنل پیدا نشد' },
        { status: 404 }
      );
    }

    mockPersonnel.splice(index, 1);

    return NextResponse.json({
      success: true,
      message: 'پرسنل با موفقیت حذف شد'
    });
  } catch (error) {
    console.error('Error deleting personnel:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در حذف پرسنل' },
      { status: 500 }
    );
  }
}
