import { NextRequest, NextResponse } from 'next/server'
import { verifyAuthToken } from '@/lib/users'
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// GET /api/auth/me - برگرداندن اطلاعات کاربر از روی توکن
export async function GET(request: NextRequest) {
	try {
		// دریافت token از cookie یا header
		const token = request.cookies.get('auth_token')?.value ||
									request.headers.get('authorization')?.replace('Bearer ', '')

		if (!token) {
			return NextResponse.json(
				{ success: false, error: 'توکن احراز هویت یافت نشد' },
				{ status: 401 }
			)
		}

		// First try to verify as customer token
		try {
			const decoded = jwt.verify(token, JWT_SECRET) as any
			if (decoded.type === 'customer') {
				// Verify customer exists in database
				const customer = await prisma.customer.findUnique({
					where: { id: decoded.id }
				})
				
				if (customer) {
					return NextResponse.json({ 
						success: true, 
						user: {
							id: customer.id,
							name: customer.name,
							phone: customer.phone,
							email: customer.email,
							role: 'customer'
						}
					}, { status: 200 })
				}
			}
		} catch (customerTokenError) {
			// If customer token verification fails, try admin token
		}

		// تایید و استخراج کاربر از token با استفاده از util موجود (برای ادمین)
		const result = verifyAuthToken(token)

		if (!result.success || !result.user) {
			return NextResponse.json(
				{ success: false, error: 'توکن نامعتبر است یا کاربر یافت نشد' },
				{ status: 401 }
			)
		}

		// موفق
		return NextResponse.json({ success: true, user: result.user }, { status: 200 })
	} catch (error) {
		// عدم لاگ اطلاعات حساس
		return NextResponse.json(
			{ success: false, error: 'خطای داخلی سرور' },
			{ status: 500 }
		)
	}
}
