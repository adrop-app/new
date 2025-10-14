"use client"

import React, { useState, useEffect } from 'react'
import { Card, Steps, Avatar, Button, Typography, Space, Divider, Spin, message, Badge, Timeline } from 'antd'
import { UserOutlined, MessageOutlined, HomeOutlined } from '@ant-design/icons'
import { useRouter, useParams } from 'next/navigation'

const { Title, Text, Paragraph } = Typography

interface DeliveryTrackingData {
  id: string
  orderNumber: string
  status: 'preparing' | 'ready' | 'picked_up' | 'on_the_way' | 'delivered'
  estimatedDelivery: string
  courier?: {
    id: string
    name: string
    phone: string
    avatar?: string
    rating: number
    location?: {
      lat: number
      lng: number
    }
  }
  restaurant: {
    name: string
    address: string
    phone: string
  }
  customer: {
    name: string
    address: string
    phone: string
  }
  timeline: Array<{
    status: string
    time: string
    description: string
  }>
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  totalAmount: number
  instructions?: string
}

export default function DeliveryTrackingPage() {
  const params = useParams()
  const router = useRouter()
  const [tracking, setTracking] = useState<DeliveryTrackingData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchTrackingData(params.id as string)
    }
  }, [params.id])

  const fetchTrackingData = async (orderId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/orders/${orderId}/tracking`)
      
      if (response.ok) {
        const data = await response.json()
        setTracking(data)
      } else {
        message.error('خطا در دریافت اطلاعات تحویل')
      }
    } catch (error) {
      console.error('Error fetching tracking data:', error)
      message.error('خطا در اتصال به سرور')
    } finally {
      setLoading(false)
    }
  }

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'preparing': return 0
      case 'ready': return 1
      case 'picked_up': return 2
      case 'on_the_way': return 3
      case 'delivered': return 4
      default: return 0
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing': return 'orange'
      case 'ready': return 'blue'
      case 'picked_up': return 'purple'
      case 'on_the_way': return 'cyan'
      case 'delivered': return 'green'
      default: return 'gray'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'preparing': return 'در حال آماده سازی'
      case 'ready': return 'آماده تحویل'
      case 'picked_up': return 'تحویل گرفته شده'
      case 'on_the_way': return 'در حال ارسال'
      case 'delivered': return 'تحویل داده شده'
      default: return 'نامشخص'
    }
  }

  const callCourier = () => {
    if (tracking?.courier?.phone) {
      window.open(`tel:${tracking.courier.phone}`)
    }
  }

  const messageCourier = () => {
    message.info('قابلیت پیام به پیک به زودی اضافه خواهد شد')
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh' 
      }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!tracking) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <Title level={3}>سفارش یافت نشد</Title>
        <Button type="primary" onClick={() => router.back()}>
          بازگشت
        </Button>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Button 
          type="text" 
          icon={<UserOutlined />} 
          onClick={() => router.back()}
        />
        <Title level={3} style={{ margin: 0 }}>
          پیگیری سفارش #{tracking.orderNumber}
        </Title>
      </div>

      {/* Current Status */}
      <Card style={{ marginBottom: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Badge 
            color={getStatusColor(tracking.status)} 
            text={getStatusText(tracking.status)}
            style={{ fontSize: '16px', fontWeight: 'bold' }}
          />
          <div style={{ marginTop: '8px' }}>
            <Text type="secondary">
              ⏰ تحویل تا: {tracking.estimatedDelivery}
            </Text>
          </div>
        </div>

        <Steps 
          current={getStatusStep(tracking.status)} 
          size="small"
          direction="horizontal"
          items={[
            {
              title: 'آماده سازی'
            },
            {
              title: 'آماده'
            },
            {
              title: 'تحویل گرفته شده'
            },
            {
              title: 'در حال ارسال'
            },
            {
              title: 'تحویل داده شده'
            }
          ]}
        />
      </Card>

      {/* Courier Information */}
      {tracking.courier && (
        <Card title="اطلاعات پیک" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Avatar size={64} src={tracking.courier.avatar}>
              {tracking.courier.name.charAt(0)}
            </Avatar>
            <div style={{ flex: 1 }}>
              <Title level={5} style={{ margin: 0 }}>
                {tracking.courier.name}
              </Title>
              <Text type="secondary">
                امتیاز: {tracking.courier.rating}/5 ⭐
              </Text>
            </div>
          </div>
          
          <Space size="middle">
            <Button 
              type="primary" 
              icon={<UserOutlined />}
              onClick={callCourier}
            >
              تماس
            </Button>
            <Button 
              icon={<MessageOutlined />}
              onClick={messageCourier}
            >
              پیام
            </Button>
          </Space>
        </Card>
      )}

      {/* Timeline */}
      <Card title="تاریخچه سفارش" style={{ marginBottom: '20px' }}>
        <Timeline
          items={tracking.timeline.map(item => ({
            children: (
              <div>
                <Text strong>{item.description}</Text>
                <br />
                <Text type="secondary">{item.time}</Text>
              </div>
            ),
            color: getStatusColor(item.status)
          }))}
        />
      </Card>

      {/* Order Details */}
      <Card title="جزئیات سفارش">
        <div style={{ marginBottom: '16px' }}>
          <Title level={5}>آیتم‌های سفارش:</Title>
          {tracking.items.map((item, index) => (
            <div key={index} style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '8px' 
            }}>
              <Text>{item.quantity}x {item.name}</Text>
              <Text>{item.price.toLocaleString()} تومان</Text>
            </div>
          ))}
          
          <Divider />
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            fontWeight: 'bold' 
          }}>
            <Text>مجموع:</Text>
            <Text>{tracking.totalAmount.toLocaleString()} تومان</Text>
          </div>
        </div>

        <Divider />

        <div style={{ marginBottom: '16px' }}>
          <Title level={5}>آدرس تحویل:</Title>
          <Paragraph>
            {tracking.customer.name}<br />
            {tracking.customer.address}<br />
            تلفن: {tracking.customer.phone}
          </Paragraph>
        </div>

        {tracking.instructions && (
          <>
            <Divider />
            <div>
              <Title level={5}>توضیحات سفارش:</Title>
              <Paragraph>{tracking.instructions}</Paragraph>
            </div>
          </>
        )}
      </Card>

      {/* Actions */}
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <Space>
          <Button onClick={() => router.push('/orders')}>
            مشاهده سفارشات
          </Button>
          <Button type="primary" onClick={() => router.push('/menu')}>
            سفارش جدید
          </Button>
        </Space>
      </div>
    </div>
  )
}
