"use client"

import React, { useEffect, useState } from 'react'
import { Card, Descriptions, Tag, List, Button, Spin, Empty, Steps, Typography } from 'antd'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeftOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { apiGet, API_ENDPOINTS, Order, OrderStatus, OrderItem } from '@/lib/api'
import { useInterval } from '../../../hooks/useInterval'

const { Step } = Steps
const { Title, Text } = Typography

interface LocalOrder {
  id: string
  orderNumber?: string
  customer: { name: string; phone: string }
  totalAmount: number
  discount?: number
  status: OrderStatus
  items: Array<{ id: string; name: string; quantity: number; price: number }>
  createdAt: string
  type: string
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string
  
  const [order, setOrder] = useState<Order | LocalOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadOrder = async () => {
    setLoading(true)
    setError(null)
    try {
      // First try to get from localStorage
      const stored = localStorage.getItem('user-orders')
      if (stored) {
        const localOrders: LocalOrder[] = JSON.parse(stored)
        const localOrder = localOrders.find(o => o.id === orderId)
        if (localOrder) {
          setOrder(localOrder)
          setLoading(false)
          return
        }
      }

      // If not found locally, try API
      try {
        const result = await apiGet<Order>(API_ENDPOINTS.ORDER_BY_ID(orderId))
        setOrder(result)
      } catch (apiError) {
        console.error('API fetch failed:', apiError)
        setError('سفارش یافت نشد')
      }
    } catch (e: any) {
      setError(e?.message || 'خطا در دریافت جزئیات سفارش')
      console.error('Order detail fetch error:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!orderId) return
    loadOrder()
  }, [orderId])

  // Poll for status updates every 8 seconds if order is from API and not in final state
  const isLocalOrder = order && 'items' in order && Array.isArray(order.items)
  const shouldPoll = order && !isLocalOrder && !['COMPLETED', 'CANCELLED', 'SERVED'].includes(order.status)
  useInterval(() => {
    if (shouldPoll) loadOrder()
  }, shouldPoll ? 8000 : null)

  const getStatusColor = (status: OrderStatus): string => {
    const colors: Record<OrderStatus, string> = {
      PENDING: 'orange',
      CONFIRMED: 'blue',
      PREPARING: 'cyan',
      READY: 'green',
      SERVED: 'green',
      COMPLETED: 'green',
      CANCELLED: 'error'
    }
    return colors[status] || 'default'
  }

  const getStatusText = (status: OrderStatus): string => {
    const texts: Record<OrderStatus, string> = {
      PENDING: 'در انتظار تایید',
      CONFIRMED: 'تایید شده',
      PREPARING: 'در حال آماده‌سازی',
      READY: 'آماده تحویل',
      SERVED: 'سرو شده',
      COMPLETED: 'تکمیل شده',
      CANCELLED: 'لغو شده'
    }
    return texts[status] || status
  }

  const stepSequence: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED']
  const getStepStatus = (currentStatus: OrderStatus, stepStatus: OrderStatus): 'wait' | 'process' | 'finish' | 'error' => {
    if (currentStatus === 'CANCELLED') return 'error'
    const currentIndex = stepSequence.indexOf(currentStatus)
    const stepIndex = stepSequence.indexOf(stepStatus)
    if (stepIndex === -1) return 'wait'
    if (stepIndex < currentIndex) return 'finish'
    if (stepIndex === currentIndex) return 'process'
    return 'wait'
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.back()}
        >
          بازگشت
        </Button>
        <Empty 
          description={error || "سفارش یافت نشد"}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.back()}
        >
          بازگشت
        </Button>
        <Tag color={getStatusColor(order.status)} style={{ fontSize: '14px', padding: '8px 16px' }}>
          {getStatusText(order.status)}
        </Tag>
      </div>

      {/* Order Progress */}
      <Card title="وضعیت سفارش" className="w-full">
        <Steps current={stepSequence.indexOf(order.status)}>
          <Step title="ثبت" icon={<ClockCircleOutlined />} status={getStepStatus(order.status, 'PENDING')} />
          <Step title="تایید" status={getStepStatus(order.status, 'CONFIRMED')} />
          <Step title="آماده‌سازی" status={getStepStatus(order.status, 'PREPARING')} />
            <Step title="آماده" status={getStepStatus(order.status, 'READY')} />
            <Step title="سرو" status={getStepStatus(order.status, 'SERVED')} />
          <Step title="تکمیل" icon={<CheckCircleOutlined />} status={getStepStatus(order.status, 'COMPLETED')} />
        </Steps>
      </Card>

      {/* Order Details */}
      <Card title="جزئیات سفارش">
        <Descriptions bordered column={1}>
          <Descriptions.Item label="شماره سفارش">
            #{order.id}
          </Descriptions.Item>
          <Descriptions.Item label="تاریخ سفارش">
            {new Date(order.createdAt).toLocaleDateString('fa-IR')}
          </Descriptions.Item>
          <Descriptions.Item label="زمان سفارش">
            {new Date(order.createdAt).toLocaleTimeString('fa-IR')}
          </Descriptions.Item>
          <Descriptions.Item label="مبلغ کل">
            <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>
              {order.totalAmount.toLocaleString()} تومان
            </Text>
          </Descriptions.Item>
          {(order as Order).customerName && (
            <Descriptions.Item label="نام مشتری">
              {(order as Order).customerName}
            </Descriptions.Item>
          )}
          {(order as Order).customerPhone && (
            <Descriptions.Item label="شماره تماس">
              {(order as Order).customerPhone}
            </Descriptions.Item>
          )}
          {(order as Order).notes && (
            <Descriptions.Item label="توضیحات">
              {(order as Order).notes}
            </Descriptions.Item>
          )}
          {(order as LocalOrder).customer && (
            <>
              <Descriptions.Item label="نام مشتری">
                {(order as LocalOrder).customer.name}
              </Descriptions.Item>
              <Descriptions.Item label="شماره تماس">
                {(order as LocalOrder).customer.phone}
              </Descriptions.Item>
            </>
          )}
        </Descriptions>
      </Card>

      {/* Order Items */}
      <Card title="آیتم‌های سفارش">
        <List
          dataSource={order.items || []}
          renderItem={(item: any) => (
            <List.Item className="flex justify-between items-center">
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <Title level={5} style={{ margin: 0 }}>
                      {item.menuItem?.name || item.name}
                    </Title>
                    {(item.menuItem?.description || item.description) && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {item.menuItem?.description || item.description}
                      </Text>
                    )}
                  </div>
                  <div className="text-left">
                    <div>
                      <Text>تعداد: {item.quantity}</Text>
                    </div>
                    <div>
                      <Text strong>
                        {(item.price * item.quantity).toLocaleString()} تومان
                      </Text>
                    </div>
                  </div>
                </div>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Estimated Time */}
  {!['COMPLETED','SERVED','CANCELLED'].includes(order.status) && (
        <Card>
          <div className="text-center space-y-2">
            <ClockCircleOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
            <Title level={4}>زمان تقریبی آماده‌سازی</Title>
            <Text style={{ fontSize: '16px' }}>
              15-25 دقیقه
            </Text>
          </div>
        </Card>
      )}
    </div>
  )
}
