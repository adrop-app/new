'use client'

import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Typography, Space, Button, Badge, Alert } from 'antd'
import { 
  ShoppingCartOutlined,
  UserOutlined,
  DollarOutlined,
  CoffeeOutlined,
  CarOutlined,
  TeamOutlined,
  SettingOutlined,
  BarChartOutlined,
  MenuOutlined,
  ShopOutlined,
  HeartOutlined,
  SafetyOutlined,
  ThunderboltOutlined,
  RightOutlined,
  BellOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import Link from 'next/link'
import dayjs from 'dayjs'
import 'dayjs/locale/fa'

const { Title, Text } = Typography
dayjs.locale('fa')

const Dashboard = () => {
  const [currentTime, setCurrentTime] = useState<string>('')
  const [stats, setStats] = useState({
    todayRevenue: 0,
    todayOrders: 0,
    activeCustomers: 52,
    pendingOrders: 12,
    kitchenQueue: 5,
    deliveryQueue: 10
  })

  // بروزرسانی زمان
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(dayjs().format('HH:mm:ss'))
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  // دریافت آمار
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats')
        if (response.ok) {
          const data = await response.json()
          setStats(prev => ({
            ...prev,
            ...data
          }))
        }
      } catch (error) {
        console.error('خطا در دریافت آمار:', error)
      }
    }
    fetchStats()
  }, [])

  // شورت‌کات‌های سریع
  const quickActions = [
    { title: 'سفارشات جدید', link: '/orders', icon: <ShoppingCartOutlined />, count: stats.pendingOrders, color: '#1890ff' },
    { title: 'آشپزخانه', link: '/kitchen', icon: <CoffeeOutlined />, count: stats.kitchenQueue, color: '#52c41a' },
    { title: 'تحویل', link: '/delivery', icon: <CarOutlined />, count: stats.deliveryQueue, color: '#fa8c16' },
    { title: 'مشتریان', link: '/customers', icon: <UserOutlined />, count: stats.activeCustomers, color: '#722ed1' },
    { title: 'منو', link: '/menu', icon: <MenuOutlined />, count: 0, color: '#13c2c2' },
    { title: 'میزها', link: '/tables', icon: <ShopOutlined />, count: 0, color: '#eb2f96' },
  ]

  // بخش‌های مدیریتی
  const managementSections = [
    { title: 'کارکنان', link: '/staff', icon: <TeamOutlined />, color: '#1890ff' },
    { title: 'موجودی', link: '/inventory', icon: <ShopOutlined />, color: '#52c41a' },
    { title: 'رزرواسیون', link: '/reservation', icon: <CalendarOutlined />, color: '#fa8c16' },
    { title: 'آنالیتیکس', link: '/analytics', icon: <BarChartOutlined />, color: '#722ed1' },
    { title: 'بازاریابی', link: '/marketing', icon: <ThunderboltOutlined />, color: '#13c2c2' },
    { title: 'وفاداری', link: '/loyalty', icon: <HeartOutlined />, color: '#eb2f96' },
  ]

  // بخش‌های تنظیمات
  const settingsSections = [
    { title: 'تنظیمات', link: '/settings', icon: <SettingOutlined />, color: '#1890ff' },
    // { title: 'امنیت', link: '/security', icon: <SafetyOutlined />, color: '#f5222d' }, // حذف شد
    { title: 'نقش‌ها', link: '/roles', icon: <TeamOutlined />, color: '#52c41a' },
    { title: 'پشتیبانی', link: '/support', icon: <BellOutlined />, color: '#fa8c16' },
  ]

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* هدر */}
      <Card style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
              🏪 داشبرد مدیریت A-DROP
            </Title>
            <Text type="secondary">
              خوش آمدید! آخرین بروزرسانی: {currentTime}
            </Text>
          </Col>
          <Col>
            <Space>
              <Badge status="success" text="آنلاین" />
              <Button type="primary" icon={<BellOutlined />}>
                اعلان‌ها
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* آمار کلی */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="فروش امروز"
              value={stats.todayRevenue}
              precision={0}
              valueStyle={{ color: '#3f8600' }}
              prefix={<DollarOutlined />}
              suffix="﷼"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="سفارشات امروز"
              value={stats.todayOrders}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="مشتریان فعال"
              value={stats.activeCustomers}
              valueStyle={{ color: '#722ed1' }}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="میانگین رضایت"
              value={4.8}
              precision={1}
              suffix="/5"
              valueStyle={{ color: '#eb2f96' }}
              prefix={<HeartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* دسترسی سریع */}
      <Card title="⚡ دسترسی سریع" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          {quickActions.map((action, index) => (
            <Col xs={24} sm={12} md={8} lg={4} key={index}>
              <Link href={action.link}>
                <Card
                  hoverable
                  style={{ textAlign: 'center', border: `2px solid ${action.color}20` }}
                >
                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <div style={{ fontSize: '24px', color: action.color }}>
                      {action.icon}
                    </div>
                    <Text strong>{action.title}</Text>
                    {action.count > 0 && (
                      <Badge count={action.count} style={{ backgroundColor: action.color }} />
                    )}
                  </Space>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>
      </Card>

      {/* بخش‌های مدیریتی */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="🎯 مدیریت عملیات">
            <Row gutter={[12, 12]}>
              {managementSections.map((section, index) => (
                <Col xs={24} sm={12} key={index}>
                  <Link href={section.link}>
                    <Card
                      size="small"
                      hoverable
                      style={{ border: `1px solid ${section.color}30` }}
                    >
                      <Space align="center">
                        <div style={{ color: section.color, fontSize: '18px' }}>
                          {section.icon}
                        </div>
                        <Text strong>{section.title}</Text>
                        <RightOutlined style={{ marginLeft: 'auto', color: '#999' }} />
                      </Space>
                    </Card>
                  </Link>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="⚙️ تنظیمات و امنیت">
            <Row gutter={[12, 12]}>
              {settingsSections.map((section, index) => (
                <Col xs={24} sm={12} key={index}>
                  <Link href={section.link}>
                    <Card
                      size="small"
                      hoverable
                      style={{ border: `1px solid ${section.color}30` }}
                    >
                      <Space align="center">
                        <div style={{ color: section.color, fontSize: '18px' }}>
                          {section.icon}
                        </div>
                        <Text strong>{section.title}</Text>
                        <RightOutlined style={{ marginLeft: 'auto', color: '#999' }} />
                      </Space>
                    </Card>
                  </Link>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>

      {/* اعلان‌های مهم */}
      {stats.pendingOrders > 0 && (
        <Alert
          message={`${stats.pendingOrders} سفارش در انتظار پردازش`}
          description="برای بررسی سفارشات جدید کلیک کنید"
          type="warning"
          showIcon
          action={
            <Link href="/orders">
              <Button size="small" type="primary">
                مشاهده سفارشات
              </Button>
            </Link>
          }
          style={{ marginTop: '24px' }}
        />
      )}
    </div>
  )
}

export default Dashboard
