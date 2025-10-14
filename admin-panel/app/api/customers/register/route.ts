// API route for customer registration (simple auth for customer app)
import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// Validation schema for customer registration
const customerRegisterSchema = z.object({
  name: z.string().min(2, 'نام باید حداقل 2 کاراکتر باشد'),
  phone: z.string().optional(),
  email: z.string().email('ایمیل معتبر وارد کنید').optional(),
}).refine(data => data.phone || data.email, {
  message: "باید شماره تلفن یا ایمیل وارد شود"
});

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = customerRegisterSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          success: false,
          message: 'اطلاعات وارد شده معتبر نیست',
          errors: validationResult.error.errors 
        },
        { status: 400 }
      );
    }

    const { name, phone, email } = validationResult.data;

    // Check if customer already exists
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        OR: [
          ...(phone ? [{ phone }] : []),
          ...(email ? [{ email }] : [])
        ]
      }
    });
    
    if (existingCustomer) {
      return NextResponse.json(
        { 
          success: false,
          message: 'مشتری با این شماره/ایمیل قبلاً ثبت شده است' 
        },
        { status: 409 }
      );
    }

    // Create new customer
    const newCustomer = await prisma.customer.create({
      data: {
        name,
        phone: phone || '',
        email,
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: newCustomer.id, 
        name: newCustomer.name,
        phone: newCustomer.phone,
        email: newCustomer.email,
        type: 'customer' 
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return NextResponse.json({
      success: true,
      message: 'ثبت نام با موفقیت انجام شد',
      token,
      user: {
        id: newCustomer.id,
        name: newCustomer.name,
        phone: newCustomer.phone,
        email: newCustomer.email
      }
    });

  } catch (error) {
    console.error('Customer registration error:', error);
    return NextResponse.json(
      { success: false, message: 'خطای سرور' },
      { status: 500 }
    );
  }
}