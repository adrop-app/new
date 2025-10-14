"use client"

import React, { useEffect, useState } from 'react'
import { List, Button, Input, Card, Divider, App } from 'antd'
import { useCart } from '../../stores/cart'
import { apiPost, CreateOrderInput } from '@/lib/api'
import { readLocalProfile } from '@/lib/profile'
import { useAuthStore } from '@/stores/auth-store'
import SurveyModal, { useSurveyTrigger } from '@/components/feedback/SurveyModal'

export default function CartPage() {
  const { message } = App.useApp()
  const { state, inc, dec, remove, clear, total } = useCart()
  const auth = useAuthStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [couponLoading, setCouponLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const { surveyVisible, surveyConfig, triggerSurvey, closeSurvey } = useSurveyTrigger()

  useEffect(() => {
    const p = readLocalProfile()
    if (p.name) setName(p.name)
    if (p.phone) setPhone(p.phone)
    
    // If user is logged in, use their info
    if (auth.user) {
      setName(auth.user.name || '')
      setPhone(auth.user.phone || '')
    }
  }, [auth.user])

  const validateCoupon = async () => {
    if (!couponCode.trim()) return
    
    setCouponLoading(true)
    try {
      const res: any = await apiPost('/api/marketing/coupons/validate', {
        code: couponCode,
        cartTotal: total
      })
      
      if (res?.success) {
        setCouponDiscount(res.data.discount || 0)
        message.success(`کوپن اعمال شد! تخفیف: ${res.data.discount?.toLocaleString()} تومان`)
      } else {
        setCouponDiscount(0)
        message.error(res?.message || 'کوپن نامعتبر است')
      }
    } catch (error) {
      setCouponDiscount(0)
      message.error('خطا در بررسی کوپن')
    } finally {
      setCouponLoading(false)
    }
  }

  const checkout = async () => {
    if (!state.items.length) return
    
    // Check if user is logged in or guest info is provided
    if (!auth.user && (!name || !phone)) {
      message.error('نام و تلفن را وارد کنید')
      return
    }
    
    setLoading(true)
    try {
      const customerInfo = auth.user 
        ? { name: auth.user.name || name, phone: auth.user.phone || phone }
        : { name, phone }
        
      const payload: CreateOrderInput = {
        customer: customerInfo,
        type: 'delivery',
        totalAmount: total - couponDiscount,
        discount: couponDiscount,
        couponCode: couponCode || undefined,
        items: state.items.map((i: any) => ({ id: i.id, quantity: i.quantity, price: i.price }))
      }
      const res: any = await apiPost('/api/orders', payload)
      if (res?.success) {
        message.success('سفارش ثبت شد')
        
        // Save order to localStorage for immediate display
        const localOrder = {
          id: res.data?.id || Date.now().toString(),
          orderNumber: res.data?.orderNumber,
          customer: customerInfo,
          totalAmount: total - couponDiscount,
          discount: couponDiscount,
          status: 'PENDING' as const,
          items: state.items.map((i: any) => ({ 
            id: i.id, 
            name: i.name, 
            quantity: i.quantity, 
            price: i.price 
          })),
          createdAt: new Date().toISOString(),
          type: 'delivery'
        }
        
        try {
          const existingOrders = JSON.parse(localStorage.getItem('user-orders') || '[]')
          const updatedOrders = [localOrder, ...existingOrders]
          localStorage.setItem('user-orders', JSON.stringify(updatedOrders))
        } catch (e) {
          console.error('Error saving order to localStorage:', e)
        }
        
        clear()
        // Trigger survey after successful order
        setTimeout(() => {
          triggerSurvey('order', res.data?.orderId || res.data?.id)
        }, 1000)
      } else {
        message.error(res?.message || 'خطا در ثبت سفارش')
      }
    } catch (e: any) {
      message.error(e?.message || 'خطای شبکه')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ padding: 16 }}>
      <Card title="سبد خرید">
        <List
          dataSource={state.items as any}
          locale={{ emptyText: 'سبد خرید خالی است' }}
          renderItem={(it: any) => (
            <List.Item
              actions={[
                <Button size="small" onClick={() => dec(it.id)} key="dec">-</Button>,
                <span key="qty">{it.quantity}</span>,
                <Button size="small" onClick={() => inc(it.id)} key="inc">+</Button>,
                <Button size="small" danger onClick={() => remove(it.id)} key="rm">حذف</Button>
              ]}
            >
              <List.Item.Meta title={it.name} description={`${(it.price * it.quantity).toLocaleString('fa-IR')} تومان`} />
            </List.Item>
          )}
        />
        <Divider />
        
        {/* Coupon Section */}
        <div style={{ marginBottom: 16 }}>
          <h4>کد تخفیف</h4>
          <div style={{ display: 'flex', gap: 8 }}>
            <Input
              placeholder="کد تخفیف را وارد کنید"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              style={{ flex: 1 }}
            />
            <Button 
              onClick={validateCoupon}
              loading={couponLoading}
              disabled={!couponCode.trim()}
            >
              اعمال
            </Button>
          </div>
          {couponDiscount > 0 && (
            <div style={{ color: 'green', marginTop: 8 }}>
              تخفیف: {couponDiscount.toLocaleString()} تومان
            </div>
          )}
        </div>

        <Divider />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
          <span>مبلغ کل</span>
          <span>{total.toLocaleString('fa-IR')} تومان</span>
        </div>
      </Card>
      
      {/* Customer Info - Only show for guests */}
      {!auth.user && (
        <Card title="اطلاعات مشتری" style={{ marginTop: 16 }}>
          <div className="grid md:grid-cols-2 gap-3">
            <Input placeholder="نام" value={name} onChange={(e) => setName(e.target.value)} />
            <Input placeholder="تلفن" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          
          <div style={{ marginTop: 16, fontSize: '18px', fontWeight: 'bold' }}>
            جمع کل: {(total - couponDiscount).toLocaleString()} تومان
            {couponDiscount > 0 && (
              <div style={{ fontSize: '14px', color: '#666', fontWeight: 'normal', marginTop: 4 }}>
                مبلغ اولیه: {total.toLocaleString()} تومان، تخفیف: -{couponDiscount.toLocaleString()} تومان
              </div>
            )}
          </div>
          
          <Button type="primary" block style={{ marginTop: 12 }} disabled={!state.items.length} loading={loading} onClick={checkout}>ثبت سفارش</Button>
        </Card>
      )}
      
      {/* For logged in users - show total and checkout button */}
      {auth.user && (
        <Card title="خلاصه سفارش" style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <strong>سفارش برای: {auth.user.name || 'کاربر'}</strong>
          </div>
          
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
            جمع کل: {(total - couponDiscount).toLocaleString()} تومان
            {couponDiscount > 0 && (
              <div style={{ fontSize: '14px', color: '#666', fontWeight: 'normal', marginTop: 4 }}>
                مبلغ اولیه: {total.toLocaleString()} تومان، تخفیف: -{couponDiscount.toLocaleString()} تومان
              </div>
            )}
          </div>
          
          <Button type="primary" block style={{ marginTop: 12 }} disabled={!state.items.length} loading={loading} onClick={checkout}>ثبت سفارش</Button>
        </Card>
      )}
      
      <SurveyModal 
        visible={surveyVisible}
        onClose={closeSurvey}
        trigger={surveyConfig.trigger}
        contextId={surveyConfig.contextId}
      />
    </main>
  )
}
