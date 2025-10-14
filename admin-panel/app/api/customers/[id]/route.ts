import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/customers/[id] - دریافت اطلاعات مشتری مشخص
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('🔹 GET /api/customers/[id] called with ID:', params.id);
    
    const customer = await prisma.customer.findUnique({
      where: { id: params.id },
      include: {
        addresses: true,
        preferences: true,
        stats: true,
        tags: true
      }
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, error: 'مشتری یافت نشد' },
        { status: 404 }
      );
    }

    console.log('🔹 Customer found:', { id: customer.id, name: customer.name });
    // نرمال‌سازی خروجی برای فرانت: تبدیل tags به string[] و پارس کردن ترجیحات
    const normalized = {
      ...customer,
      tags: customer.tags?.map((t: any) => t.name) || [],
      preferences: customer.preferences ? {
        ...customer.preferences,
        favoriteItems: safeParseArray(customer.preferences.favoriteItems),
        allergies: safeParseArray(customer.preferences.allergies)
      } : null
    };

    return NextResponse.json({
      success: true,
      data: normalized,
    });
  } catch (error) {
    console.error('❌ Error fetching customer:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت اطلاعات مشتری' },
      { status: 500 }
    );
  }
}

// Helper: parse JSON arrays safely
function safeParseArray(val: any): string[] {
  try {
    if (Array.isArray(val)) return val as string[];
    if (typeof val === 'string') return JSON.parse(val || '[]');
    return [];
  } catch {
    return [];
  }
}

// PUT /api/customers/[id] - ویرایش اطلاعات مشتری
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('🔹 PUT /api/customers/[id] called with ID:', params.id);
    
    const body = await request.json();
    console.log('🔹 Update data received:', body);
    
    const { 
      name, 
      email, 
      phone, 
      dateOfBirth, 
      gender, 
      tier, 
      status,
      avatar,
      tags = []
    } = body;

    // بررسی وجود مشتری
    const existingCustomer = await prisma.customer.findUnique({
      where: { id: params.id }
    });

    if (!existingCustomer) {
      return NextResponse.json(
        { success: false, error: 'مشتری یافت نشد' },
        { status: 404 }
      );
    }

    // بررسی تکراری نبودن ایمیل (اگر ایمیل تغییر کرده)
    if (email && email !== existingCustomer.email) {
      const emailExists = await prisma.customer.findFirst({
        where: { 
          email: email,
          id: { not: params.id }
        }
      });
      
      if (emailExists) {
        return NextResponse.json(
          { success: false, error: 'این ایمیل قبلاً ثبت شده است' },
          { status: 400 }
        );
      }
    }

    // بررسی تکراری نبودن شماره تلفن (اگر شماره تغییر کرده)
    if (phone && phone !== existingCustomer.phone) {
      const phoneExists = await prisma.customer.findFirst({
        where: { 
          phone: phone,
          id: { not: params.id }
        }
      });
      
      if (phoneExists) {
        return NextResponse.json(
          { success: false, error: 'این شماره تلفن قبلاً ثبت شده است' },
          { status: 400 }
        );
      }
    }

    // اگر tier تغییر کرده باشد، آن را با نام سطح ذخیره می‌کنیم و در صورت امکان عضو باشگاه را نیز همگام می‌کنیم
    let resolvedTierName: string | undefined = undefined;
    let resolvedTierId: string | undefined = undefined;
    if (tier !== undefined) {
      try {
        const byId = await prisma.loyaltyTier.findUnique({ where: { id: tier } as any });
        if (byId) {
          resolvedTierName = byId.name;
          resolvedTierId = byId.id;
        } else if (typeof tier === 'string') {
          const byName = await prisma.loyaltyTier.findFirst({ where: { name: tier } });
          if (byName) {
            resolvedTierName = byName.name;
            resolvedTierId = byName.id;
          } else {
            resolvedTierName = tier; // فالو بک به همان مقدار رشته‌ای
          }
        }
      } catch (e) {
        resolvedTierName = typeof tier === 'string' ? tier : undefined;
      }
    }

    // بروزرسانی مشتری
    const updatedCustomer = await prisma.customer.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(email !== undefined && { email: email || null }),
        ...(phone && { phone }),
  ...(avatar !== undefined && { avatar: avatar || null }),
        ...(dateOfBirth !== undefined && { dateOfBirth: dateOfBirth || null }),
        ...(gender !== undefined && { gender: gender || null }),
        ...(resolvedTierName !== undefined && { tier: resolvedTierName }),
        ...(status && { status }),
        updatedAt: new Date(),
        tags: {
          deleteMany: {},
          create: (tags || []).map((tagName: string) => ({
            name: tagName,
          })),
        },
      },
      include: {
        addresses: true,
        preferences: true,
        stats: true,
        tags: true
      }
    });

    // همگام‌سازی عضویت باشگاه مشتریان با تغییر سطح یا وضعیت
    try {
      // پیدا کردن عضویت موجود
      const existingMember = await prisma.loyaltyMember.findUnique({ where: { customerId: params.id } });

      // اگر مشتری مسدود/غیرفعال شد، عضویت را نیز غیرفعال کن؛ و برعکس
      let newIsActive: boolean | undefined = undefined;
      if (status) {
        newIsActive = status === 'Active';
      }

      if (existingMember) {
        await prisma.loyaltyMember.update({
          where: { customerId: params.id },
          data: {
            ...(resolvedTierId && { tierId: resolvedTierId }),
            ...(newIsActive !== undefined && { isActive: newIsActive })
          }
        });
      } else {
        // اگر عضویتی وجود ندارد، ایجاد کن (با کمترین سطح فعال اگر tierId مشخص نشد)
        let finalTierId = resolvedTierId;
        if (!finalTierId) {
          const defaultTier = await prisma.loyaltyTier.findFirst({
            where: { isActive: true },
            orderBy: { minPoints: 'asc' }
          });
          finalTierId = defaultTier?.id;
        }
        if (finalTierId) {
          await prisma.loyaltyMember.create({
            data: {
              customerId: params.id,
              tierId: finalTierId,
              isActive: newIsActive !== undefined ? newIsActive : true
            }
          });
        }
      }
    } catch (e) {
      console.warn('⚠️ Failed to sync loyalty membership on customer update', e);
    }

    // تبدیل tags به array از strings
    const customerWithTags = {
      ...updatedCustomer,
      tags: updatedCustomer.tags.map(tag => tag.name),
    };

    console.log('🔹 Customer updated successfully:', { id: customerWithTags.id, name: customerWithTags.name });

    return NextResponse.json({
      success: true,
      data: customerWithTags,
      message: 'اطلاعات مشتری با موفقیت بروزرسانی شد',
    });
  } catch (error) {
    console.error('❌ Error updating customer:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ویرایش اطلاعات مشتری' },
      { status: 500 }
    );
  }
}

// DELETE /api/customers/[id] - حذف مشتری
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('🔹 DELETE /api/customers/[id] called with ID:', params.id);
    
    // بررسی وجود مشتری
    const existingCustomer = await prisma.customer.findUnique({
      where: { id: params.id }
    });

    if (!existingCustomer) {
      return NextResponse.json(
        { success: false, error: 'مشتری یافت نشد' },
        { status: 404 }
      );
    }

    // حذف مشتری (کاسکید حذف related data ها)
    await prisma.customer.delete({
      where: { id: params.id }
    });

    console.log('🔹 Customer deleted successfully:', { id: params.id, name: existingCustomer.name });

    return NextResponse.json({
      success: true,
      message: 'مشتری با موفقیت حذف شد',
    });
  } catch (error) {
    console.error('❌ Error deleting customer:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در حذف مشتری' },
      { status: 500 }
    );
  }
}
