"use client"

import React, { useEffect, useState, useCallback } from 'react'
import { List, Tag, Card, Button, Empty, Spin, Tabs } from 'antd'
import Link from 'next/link'
import { apiGet, API_ENDPOINTS, Order, OrderStatus } from '@/lib/api'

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

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [localOrders, setLocalOrders] = useState<LocalOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadLocalOrders = () => {
    try {
      const stored = localStorage.getItem('user-orders')
      if (stored) {
        const parsed = JSON.parse(stored)
        setLocalOrders(Array.isArray(parsed) ? parsed : [])
      }
    } catch (e) {
      console.error('Error loading local orders:', e)
    }
  }

  // Sync local orders with API
  const syncOrderStatus = useCallback(async () => {
    try {
      const stored = localStorage.getItem('user-orders')
      if (!stored) return

      const localOrders: LocalOrder[] = JSON.parse(stored)
      let hasUpdates = false

      // Check status for each local order
      const updatedOrders = await Promise.all(
        localOrders.map(async (localOrder) => {
          try {
            // Only sync orders that might have status updates
            if (['COMPLETED', 'CANCELLED', 'SERVED'].includes(localOrder.status)) {
              return localOrder // Final states, no need to sync
            }

            // Try to get updated status from API
            const apiOrder = await apiGet(`/api/orders/${localOrder.id}`) as any
            if (apiOrder && apiOrder.status !== localOrder.status) {
              hasUpdates = true
              return {
                ...localOrder,
                status: apiOrder.status,
                orderNumber: apiOrder.orderNumber || localOrder.orderNumber
              }
            }
          } catch (error) {
            // API call failed, keep local order as is
            console.log(`Failed to sync order ${localOrder.id}:`, error)
          }
          
          return localOrder
        })
      )

      // Update localStorage if there were changes
      if (hasUpdates) {
        localStorage.setItem('user-orders', JSON.stringify(updatedOrders))
        console.log('Orders synced with API')
        loadLocalOrders() // Refresh local state
      }
    } catch (error) {
      console.error('Error syncing orders:', error)
    }
  }, [])

  // Listen for order updates and sync periodically
  useEffect(() => {
    // Initial sync
    syncOrderStatus()

    // Set up interval for periodic sync
    const interval = setInterval(syncOrderStatus, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [syncOrderStatus])

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiGet<Order[]>(`${API_ENDPOINTS.ORDERS}?limit=20`)
      setOrders(result || [])
    } catch (e: any) {
      setError(e?.message || 'خطا در دریافت سفارشات')
      console.error('Orders fetch error:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { 
    load()
    loadLocalOrders()
  }, [])

  const getStatusColor = (status: OrderStatus) => {
    const map: Record<OrderStatus, string> = {
      PENDING: 'orange',
      CONFIRMED: 'blue',
      PREPARING: 'purple',
      READY: 'cyan',
      SERVED: 'green',
      COMPLETED: 'green',
      CANCELLED: 'red'
    }
    return map[status]
  }

  const getStatusText = (status: OrderStatus) => {
    const map: Record<OrderStatus, string> = {
      PENDING: 'در انتظار',
      CONFIRMED: 'تایید شده',
      PREPARING: 'در حال آماده‌سازی',
      READY: 'آماده',
      SERVED: 'سرو شده',
      COMPLETED: 'تکمیل شده',
      CANCELLED: 'لغو شده'
    }
    return map[status]
  }

  // Separate active and completed orders
  const allOrders = [...localOrders, ...(Array.isArray(orders) ? orders : [])]
  const activeOrders = allOrders.filter(order => 
    ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(order.status)
  )
  const completedOrders = allOrders.filter(order => 
    ['SERVED', 'COMPLETED', 'CANCELLED'].includes(order.status)
  )

  const renderOrdersList = (ordersList: (Order | LocalOrder)[]) => (
    <List
      itemLayout="horizontal"
      dataSource={ordersList}
      locale={{ emptyText: 'سفارشی یافت نشد' }}
      renderItem={(order) => (
        <List.Item
          actions={[
            <Link key="view" href={`/orders/${order.id}`}>
              <Button type="link" size="small">مشاهده جزئیات</Button>
            </Link>
          ]}
        >
          <List.Item.Meta
            title={
              <div className="flex items-center gap-2">
                <span>سفارش #{order.orderNumber || order.id.slice(-8)}</span>
                <Tag color={getStatusColor(order.status)}>
                  {getStatusText(order.status)}
                </Tag>
              </div>
            }
            description={
              <div>
                <div>مبلغ: {order.totalAmount.toLocaleString('fa-IR')} تومان</div>
                <div>تاریخ: {new Date(order.createdAt).toLocaleDateString('fa-IR')}</div>
                {(order as Order).estimatedTime && (
                  <div>زمان تخمینی: {(order as Order).estimatedTime} دقیقه</div>
                )}
                {(order as LocalOrder).items && (
                  <div>
                    تعداد آیتم‌ها: {(order as LocalOrder).items.reduce((sum, item) => sum + item.quantity, 0)}
                  </div>
                )}
              </div>
            }
          />
        </List.Item>
      )}
    />
  )

  if (error) {
    return (
      <Card title="سفارش‌های من">
        <Empty 
          description={error}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" onClick={load}>تلاش مجدد</Button>
        </Empty>
      </Card>
    )
  }

  return (
    <main>
      <Card 
        title="سفارش‌های من" 
        extra={
          <Button 
            size="small" 
            onClick={() => { load(); loadLocalOrders(); }} 
            loading={loading}
            type="default"
          >
            بروزرسانی
          </Button>
        }
      >
        <Spin spinning={loading}>
          <Tabs
            defaultActiveKey="active"
            items={[
              {
                key: 'active',
                label: `در حال اجرا (${activeOrders.length})`,
                children: renderOrdersList(activeOrders)
              },
              {
                key: 'completed',
                label: `گذشته (${completedOrders.length})`,
                children: renderOrdersList(completedOrders)
              }
            ]}
          />
        </Spin>
      </Card>
    </main>
  )
}
