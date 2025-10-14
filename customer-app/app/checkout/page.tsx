"use client"
import React, { useState, useEffect } from 'react'
import { Card, Form, Input, Button, Radio, Divider, List, Typography, Alert, Space, Tag, App } from 'antd'
import { StarOutlined, GiftOutlined, UserOutlined } from '@ant-design/icons'
import { apiPost, apiGet, API_ENDPOINTS, CreateOrderInput } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import { useCart } from '@/stores/cart'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface MarketingOffer {
  id: string;
  title: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumAmount?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  category: string;
}

interface MarketingCoupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumAmount?: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export default function CheckoutPage() {
  const { message } = App.useApp()
  const router = useRouter()
  const auth = useAuthStore()
  const { user, fetchUser } = auth
  const cart = useCart()
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [offers, setOffers] = useState<MarketingOffer[]>([])
  const [appliedCoupon, setAppliedCoupon] = useState<MarketingCoupon | null>(null)
  const [couponCode, setCouponCode] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  useEffect(() => {
    fetchUser()
  }, [])

  useEffect(() => {
    // Pre-fill form with user data if logged in
    if (user) {
      form.setFieldsValue({
        name: user.name,
        phone: user.phone || user.email
      })
    }
  }, [user, form])

  // Cart derived values
  const subtotal = cart.state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  
  // Calculate applicable offers
  const applicableOffers = offers.filter(offer => 
    offer.isActive && 
    new Date(offer.endDate) > new Date() &&
    (!offer.minimumAmount || subtotal >= offer.minimumAmount)
  )
  
  // Calculate total discount
  const offerDiscount = applicableOffers.reduce((total, offer) => {
    if (offer.discountType === 'PERCENTAGE') {
      return total + (subtotal * offer.discountValue / 100)
    } else {
      return total + offer.discountValue
    }
  }, 0)
  
  const couponDiscount = appliedCoupon ? (
    appliedCoupon.discountType === 'PERCENTAGE' 
      ? subtotal * appliedCoupon.discountValue / 100
      : appliedCoupon.discountValue
  ) : 0
  
  const totalDiscount = offerDiscount + couponDiscount
  const total = Math.max(0, subtotal - totalDiscount)

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const offersRes = await apiGet<MarketingOffer[]>(API_ENDPOINTS.MARKETING_OFFERS)
        setOffers(offersRes || [])
      } catch (error) {
        console.error('Error fetching offers:', error)
      }
    }
    fetchOffers()
  }, [])

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      message.error('کد کوپن را وارد کنید')
      return
    }
    
    setCouponLoading(true)
    try {
      const couponsRes = await apiGet<MarketingCoupon[]>(API_ENDPOINTS.MARKETING_COUPONS)
      const coupon = (couponsRes || []).find(c => 
        c.code.toUpperCase() === couponCode.toUpperCase() &&
        c.isActive &&
        new Date(c.endDate) > new Date() &&
        c.usedCount < c.usageLimit &&
        (!c.minimumAmount || subtotal >= c.minimumAmount)
      )
      
      if (coupon) {
        setAppliedCoupon(coupon)
        message.success(`کوپن ${coupon.code} اعمال شد`)
      } else {
        message.error('کوپن نامعتبر یا منقضی شده است')
      }
    } catch (error) {
      message.error('خطا در بررسی کوپن')
    } finally {
      setCouponLoading(false)
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    message.info('کوپن حذف شد')
  }

  const submit = async (values: any) => {
    if (!cart.state.items.length) {
      message.error('سبد خرید خالی است')
      return
    }
    let currentUser = user
    // If not logged in, perform quick login or quick register first
    if (!user) {
      if (!values.password || values.password.length < 6) {
        message.error('رمز عبور باید حداقل ۶ کاراکتر باشد')
        return
      }
      let ok = false
      if (authMode === 'login') {
        ok = await auth.login(values.phone, values.password)
      } else {
        if (!values.name) {
          message.error('نام را وارد کنید')
          return
        }
        ok = await auth.register(values.name, values.phone, values.password)
      }
      if (!ok) {
        message.error(auth.error || (authMode === 'login' ? 'خطا در ورود' : 'خطا در ثبت نام'))
        return
      }
      // After auth, fetch user and use their info
      await auth.fetchUser()
      currentUser = auth.user
    }
    // Place order as logged-in user
    const payload: CreateOrderInput = {
      customer: { 
        name: currentUser?.name || values.name, 
        phone: currentUser?.phone || (currentUser as any)?.email || values.phone 
      },
      type: values.type,
      totalAmount: total,
      paymentMethod: values.paymentMethod,
      notes: values.notes,
      tableNumber: values.type === 'dine-in' ? values.tableNumber : undefined,
      items: cart.state.items.map(item => ({ id: item.id, quantity: item.quantity, price: item.price })),
      discount: totalDiscount,
      couponCode: appliedCoupon?.code
    }
    setLoading(true)
    try {
      const res: any = await apiPost(API_ENDPOINTS.ORDERS, payload)
      const orderId = res?.order?.id || res?.id
      message.success('سفارش ثبت شد')
      cart.clear()
      if (orderId) router.push(`/orders/${orderId}`)
    } catch (e: any) {
      message.error(e?.message || 'خطا در ثبت سفارش')
    } finally { setLoading(false) }
  }

  return (
    <main className="py-6">
      <Card title="تکمیل سفارش" style={{ maxWidth: 800, margin: '0 auto' }}>
        {!user && (
          <Alert
            message="حساب کاربری ندارید؟"
            description={
              <span>
                برای تجربه بهتر، <Link href="/auth/register">ثبت نام کنید</Link> یا <Link href="/auth/login">وارد شوید</Link>
              </span>
            }
            type="info"
            showIcon
            icon={<UserOutlined />}
            style={{ marginBottom: 16 }}
          />
        )}
        
        <Form form={form} layout="vertical" initialValues={{ type:'dine-in', paymentMethod:'cash' }} onFinish={submit}>
          {!user && (
            <div style={{ marginBottom: 12 }}>
              <Typography.Text>ورود/ثبت‌نام سریع</Typography.Text>
              <div>
                <Radio.Group 
                  value={authMode}
                  onChange={(e)=> setAuthMode(e.target.value)}
                  style={{ marginTop: 8 }}
                >
                  <Radio.Button value="login">ورود سریع</Radio.Button>
                  <Radio.Button value="register">ثبت‌نام سریع</Radio.Button>
                </Radio.Group>
              </div>
            </div>
          )}
          {(!!user || authMode === 'register') && (
            <Form.Item 
              name="name" 
              label="نام" 
              rules={user ? [] : [{ required:true, message:'نام را وارد کنید'}]}
            >
              <Input disabled={!!user} placeholder={user ? user.name : "نام خود را وارد کنید"} />
            </Form.Item>
          )}
          <Form.Item name="phone" label="تلفن" rules={[{ required:true, message:'تلفن را وارد کنید'}]}>
            <Input disabled={!!user} placeholder={user ? (user.phone || user.email) : "شماره تلفن یا ایمیل خود را وارد کنید"} />
          </Form.Item>
          {!user && (
            <Form.Item name="password" label="رمز عبور" rules={[{ required:true, message:'رمز عبور را وارد کنید' }, { min:6, message:'رمز عبور باید حداقل ۶ کاراکتر باشد' }]} hasFeedback>
              <Input.Password placeholder="حداقل ۶ کاراکتر" />
            </Form.Item>
          )}
          <Form.Item name="type" label="نوع سفارش">
            <Radio.Group>
              <Radio.Button value="dine-in">حضوری</Radio.Button>
              <Radio.Button value="takeaway">بیرون‌بر</Radio.Button>
              <Radio.Button value="delivery" disabled>ارسالی</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(p,c)=>p.type!==c.type}>
            {({ getFieldValue }) => getFieldValue('type') === 'dine-in' && (
              <Form.Item name="tableNumber" label="شماره میز" rules={[{ required:true, message:'شماره میز را وارد کنید'}]}>
                <Input />
              </Form.Item>
            )}
          </Form.Item>
          <Form.Item name="paymentMethod" label="روش پرداخت">
            <Radio.Group>
              <Radio value="cash">نقدی</Radio>
              <Radio value="card">کارت</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="notes" label="یادداشت">
            <Input.TextArea rows={3} />
          </Form.Item>
          
          {/* Coupon Section */}
          <Divider />
          <Typography.Title level={5}>
            <GiftOutlined className="mr-2" />
            کوپن تخفیف
          </Typography.Title>
          <Space.Compact style={{ width: '100%' }} className="mb-4">
            <Input
              placeholder="کد کوپن را وارد کنید"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={!!appliedCoupon}
            />
            <Button 
              type="primary" 
              onClick={applyCoupon}
              loading={couponLoading}
              disabled={!!appliedCoupon || !couponCode.trim()}
            >
              اعمال
            </Button>
          </Space.Compact>
          
          {appliedCoupon && (
            <Alert
              message={`کوپن ${appliedCoupon.code} اعمال شد`}
              description={appliedCoupon.description}
              type="success"
              closable
              onClose={removeCoupon}
              className="mb-4"
            />
          )}
          
          <div className="mb-4">
            <Link href="/coupons">
              <Button type="link" size="small">
                مشاهده همه کوپن‌ها و پیشنهادات
              </Button>
            </Link>
          </div>
          
          {/* Active Offers */}
          {applicableOffers.length > 0 && (
            <>
              <Typography.Title level={5}>
                <StarOutlined className="mr-2" />
                پیشنهادات اعمال شده
              </Typography.Title>
              <List
                size="small"
                dataSource={applicableOffers}
                renderItem={(offer) => (
                  <List.Item>
                    <div className="flex justify-between w-full">
                      <span>{offer.title}</span>
                      <Tag color="green">
                        {offer.discountType === 'PERCENTAGE' 
                          ? `${offer.discountValue}%` 
                          : `${offer.discountValue.toLocaleString('fa-IR')} تومان`
                        } تخفیف
                      </Tag>
                    </div>
                  </List.Item>
                )}
                className="mb-4"
              />
            </>
          )}
          
          <Divider />
          <Typography.Title level={5}>اقلام</Typography.Title>
          {cart.state.items.length === 0 ? (
            <div className="text-gray-500 text-sm">سبد خالی است - <Link href="/menu">رفتن به منو</Link></div>
          ) : (
            <List
              dataSource={cart.state.items}
              renderItem={(item)=>(
                <List.Item>
                  <div className="flex justify-between w-full">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{(item.price * item.quantity).toLocaleString()} ریال</span>
                  </div>
                </List.Item>
              )}
            />
          )}
          <Divider />
          
          {/* Price Summary */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between">
              <span>جمع فرعی</span>
              <span>{subtotal.toLocaleString('fa-IR')} ریال</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>تخفیف</span>
                <span>-{totalDiscount.toLocaleString('fa-IR')} ریال</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-lg border-t pt-2">
              <span>جمع کل</span>
              <span>{total.toLocaleString('fa-IR')} ریال</span>
            </div>
          </div>
          <Button type="primary" htmlType="submit" block loading={loading} disabled={!cart.state.items.length}>ثبت سفارش</Button>
        </Form>
      </Card>
    </main>
  )
}