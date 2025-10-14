// API route for customer login (simple auth for customer app)
import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// Validation schema for customer login
const customerLoginSchema = z.object({
  phone: z.string().optional(),
  email: z.string().email('ایمیل معتبر وارد کنید').optional(),
  password: z.string().optional(), // Optional for simple auth
}).refine(data => data.phone || data.email, {
  message: "باید شماره تلفن یا ایمیل وارد شود"
});

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = customerLoginSchema.safeParse(body);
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

    const { phone, email } = validationResult.data;

    // Find customer
    let customer = await prisma.customer.findFirst({
      where: {
        OR: [
          ...(phone ? [{ phone }] : []),
          ...(email ? [{ email }] : [])
        ]
      }
    });
    
    if (!customer) {
      // For simple auth, auto-register new customers
      customer = await prisma.customer.create({
        data: {
          name: phone || email?.split('@')[0] || 'مشتری جدید',
          phone: phone || '',
          email,
        }
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: customer.id, 
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        type: 'customer' 
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return NextResponse.json({
      success: true,
      message: 'با موفقیت وارد شدید',
      token,
      user: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email
      }
    });

  } catch (error) {
    console.error('Customer login error:', error);
    return NextResponse.json(
      { success: false, message: 'خطای سرور' },
      { status: 500 }
    );
  }
}