import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - دریافت تمام دسته‌بندی‌های انبار
export async function GET(request: NextRequest) {
  try {
    console.log('📂 Inventory Categories GET API called');
    
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const categories = await prisma.inventoryCategory.findMany({
      where,
      include: {
        items: {
          select: {
            id: true,
            name: true,
            currentStock: true,
            status: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    console.log(`📂 Found ${categories.length} inventory categories`);

    return NextResponse.json({
      success: true,
      data: categories
    });

  } catch (error) {
    console.error('❌ Inventory Categories GET error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در دریافت دسته‌بندی‌های انبار',
      data: []
    }, { status: 500 });
  }
}

// POST - اضافه کردن دسته‌بندی جدید
export async function POST(request: NextRequest) {
  try {
    console.log('📂 Inventory Categories POST API called');
    const body = await request.json();
    console.log('📂 Request body:', body);

    const newCategory = await prisma.inventoryCategory.create({
      data: {
        name: body.name,
        description: body.description,
        isActive: body.isActive ?? true
      }
    });

    console.log('📂 Created inventory category:', newCategory.id);

    return NextResponse.json({
      success: true,
      message: 'دسته‌بندی انبار با موفقیت ایجاد شد',
      data: newCategory
    });

  } catch (error) {
    console.error('❌ Inventory Categories POST error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در ایجاد دسته‌بندی انبار'
    }, { status: 500 });
  }
}

// نکته: عملیات PUT و DELETE به فایل [id]/route.ts منتقل شده‌اند
// برای رعایت استاندارد REST API
