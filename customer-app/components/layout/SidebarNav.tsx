"use client"

import React, { useState } from 'react'
import { Drawer, Badge, Button, Avatar, Typography, Divider } from 'antd'
import Link from 'next/link'
import {
  HomeOutlined,
  OrderedListOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  CustomerServiceOutlined,
  GiftOutlined,
  FireOutlined,
  HeartOutlined,
  HistoryOutlined,
  MenuOutlined,
  CloseOutlined,
  LogoutOutlined,
  SettingOutlined
} from '@ant-design/icons'
import { useCart } from '../../stores/cart'
import { useAuthStore } from '@/stores/auth-store'

const { Title, Text } = Typography

export default function SidebarNav() {
  const [visible, setVisible] = useState(false)
  const { state } = useCart()
  const { user, logout } = useAuthStore()
  const cartCount = state.items.reduce((sum, item) => sum + item.quantity, 0)

  const mainMenuItems = [
    {
      key: 'home',
      icon: <HomeOutlined />,
      label: 'صفحه اصلی',
      href: '/',
      description: 'بازگشت به خانه'
    },
    {
      key: 'menu',
      icon: <OrderedListOutlined />,
      label: 'منوی غذا',
      href: '/menu',
      description: 'مشاهده تمام غذاها'
    },
    {
      key: 'cart',
      icon: <ShoppingCartOutlined />,
      label: 'سبد خرید',
      href: '/cart',
      description: `${cartCount} مورد در سبد`,
      badge: cartCount
    },
    {
      key: 'orders',
      icon: <HistoryOutlined />,
      label: 'سفارش‌های من',
      href: '/orders',
      description: 'پیگیری سفارشات'
    },
  ]

  const serviceMenuItems = [
    {
      key: 'ai',
      icon: <FireOutlined />,
      label: 'دستیار هوشمند',
      href: '/ai',
      description: 'سفارش با AI'
    },
    {
      key: 'support',
      icon: <CustomerServiceOutlined />,
      label: 'پشتیبانی',
      href: '/support',
      description: 'تماس با پشتیبانی'
    },
    {
      key: 'loyalty',
      icon: <GiftOutlined />,
      label: 'امتیازات و تخفیف‌ها',
      href: '/loyalty',
      description: 'امتیازات شما'
    },
  ]

  const accountMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'پروفایل من',
      href: '/profile',
      description: 'اطلاعات حساب کاربری'
    },
    {
      key: 'favorites',
      icon: <HeartOutlined />,
      label: 'علاقه‌مندی‌ها',
      href: '/favorites',
      description: 'غذاهای مورد علاقه'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'تنظیمات',
      href: '/settings',
      description: 'تنظیمات اپلیکیشن'
    },
  ]

  const handleMenuClick = (href: string) => {
    setVisible(false)
  }

  const handleLogout = () => {
    logout()
    setVisible(false)
  }

  const renderMenuItem = (item: any) => (
    <Link href={item.href} key={item.key} onClick={() => handleMenuClick(item.href)}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: 'var(--space-3) var(--space-4)',
        borderRadius: 'var(--radius-md)',
        transition: 'all 0.2s ease',
        cursor: 'pointer',
        position: 'relative',
      }}
      className="hover:bg-gray-50"
      >
        <div style={{
          fontSize: '20px',
          color: 'var(--primary-500)',
          marginLeft: 'var(--space-3)',
          position: 'relative',
        }}>
          {item.badge && item.badge > 0 ? (
            <Badge count={item.badge} size="small" offset={[8, -8]}>
              {item.icon}
            </Badge>
          ) : (
            item.icon
          )}
        </div>
        <div style={{ flex: 1 }}>
          <Text style={{ 
            fontWeight: 600, 
            color: 'var(--text-primary)',
            fontSize: '15px'
          }}>
            {item.label}
          </Text>
          <br />
          <Text style={{ 
            fontSize: '12px', 
            color: 'var(--text-secondary)' 
          }}>
            {item.description}
          </Text>
        </div>
      </div>
    </Link>
  )

  return (
    <>
      {/* Floating Menu Button */}
      <Button
        type="text"
        shape="circle"
        size="large"
        icon={<MenuOutlined />}
        onClick={() => setVisible(true)}
        style={{
          position: 'fixed',
          top: '50%',
          right: '20px',
          transform: 'translateY(-50%)',
          width: '48px',
          height: '48px',
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
          border: '1px solid #F2F2F7',
          zIndex: 998,
          color: '#FF6B35',
          fontSize: '18px',
        }}
        className="hover:scale-110"
      />

      {/* Enhanced Sidebar Drawer */}
      <Drawer
        title={null}
        placement="right"
        width={320}
        open={visible}
        onClose={() => setVisible(false)}
        closeIcon={null}
        styles={{
          body: { 
            padding: 0,
            background: '#F8F9FA',
          },
          header: { 
            display: 'none' 
          }
        }}
      >
        <div style={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          background: '#FFFFFF',
        }}>
          {/* Header */}
          <div style={{
            padding: '20px',
            background: 'linear-gradient(135deg, #FF6B35 0%, #E85A2B 100%)',
            color: 'white',
            position: 'relative',
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '16px',
            }}>
              <Title level={4} style={{ color: 'white', margin: 0 }}>
                منو
              </Title>
              <Button
                type="text"
                shape="circle"
                icon={<CloseOutlined />}
                onClick={() => setVisible(false)}
                style={{
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                }}
              />
            </div>
            
            {/* User Info */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Avatar 
                  size={48} 
                  icon={<UserOutlined />}
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                  }}
                />
                <div>
                  <Text style={{ color: 'white', fontWeight: 600, fontSize: '16px' }}>
                    {user.name || 'کاربر عزیز'}
                  </Text>
                  <br />
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '13px' }}>
                    {user.phone || user.email}
                  </Text>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <Avatar 
                  size={48} 
                  icon={<UserOutlined />}
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.2)',
                    marginBottom: '8px',
                  }}
                />
                <Text style={{ color: 'white', fontSize: '14px' }}>
                  خوش آمدید
                </Text>
              </div>
            )}
          </div>

          {/* Menu Content */}
          <div style={{ 
            flex: 1, 
            padding: '20px 0',
            overflowY: 'auto',
          }}>
            {/* Main Menu */}
            <div style={{ marginBottom: '20px' }}>
              <Text style={{ 
                fontSize: '12px', 
                color: '#8E8E93',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                padding: '0 20px',
              }}>
                دسترسی سریع
              </Text>
              <div style={{ marginTop: '8px' }}>
                {mainMenuItems.map(renderMenuItem)}
              </div>
            </div>

            <Divider style={{ margin: '8px 20px' }} />

            {/* Services */}
            <div style={{ marginBottom: '20px' }}>
              <Text style={{ 
                fontSize: '12px', 
                color: '#8E8E93',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                padding: '0 20px',
              }}>
                خدمات
              </Text>
              <div style={{ marginTop: '8px' }}>
                {serviceMenuItems.map(renderMenuItem)}
              </div>
            </div>

            <Divider style={{ margin: '8px 20px' }} />

            {/* Account */}
            <div>
              <Text style={{ 
                fontSize: '12px', 
                color: '#8E8E93',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                padding: '0 20px',
              }}>
                حساب کاربری
              </Text>
              <div style={{ marginTop: '8px' }}>
                {accountMenuItems.map(renderMenuItem)}
              </div>
            </div>
          </div>

          {/* Footer */}
          {user && (
            <div style={{ 
              padding: '20px',
              borderTop: '1px solid #F2F2F7',
            }}>
              <Button
                type="text"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                style={{
                  width: '100%',
                  height: '44px',
                  color: '#FF3B30',
                  fontWeight: 600,
                  borderRadius: '12px',
                }}
                className="hover:bg-red-50"
              >
                خروج از حساب
              </Button>
            </div>
          )}
        </div>
      </Drawer>
    </>
  )
}