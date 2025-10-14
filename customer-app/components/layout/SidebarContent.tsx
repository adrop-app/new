"use client"

import React from 'react'
import { Badge, Avatar, Typography, Divider } from 'antd'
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
  LogoutOutlined,
  SettingOutlined,
  PhoneOutlined
} from '@ant-design/icons'
import { useCart } from '../../stores/cart'
import { useAuthStore } from '@/stores/auth-store'

const { Title, Text } = Typography

interface SidebarContentProps {
  onMenuClick?: (href: string) => void
}

export default function SidebarContent({ onMenuClick }: SidebarContentProps) {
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
      key: 'reservation',
      icon: <UserOutlined />,
      label: 'رزرو میز',
      href: '/reservation',
      description: 'رزرو میز رستوران'
    },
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
      key: 'about',
      icon: <PhoneOutlined />,
      label: 'درباره ما',
      href: '/about',
      description: 'اطلاعات رستوران'
    },
  ]

  const handleMenuClick = (href: string) => {
    if (onMenuClick) {
      onMenuClick(href)
    }
  }

  const handleLogout = () => {
    logout()
    if (onMenuClick) {
      onMenuClick('/')
    }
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
            display: 'block',
            fontSize: '15px',
          }}>
            {item.label}
          </Text>
          <Text style={{ 
            fontSize: '12px', 
            color: 'var(--text-secondary)',
            display: 'block',
            marginTop: '2px',
          }}>
            {item.description}
          </Text>
        </div>
      </div>
    </Link>
  )

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'white',
    }}>
      {/* User Profile Section */}
      {user && (
        <div style={{
          padding: 'var(--space-6) var(--space-4)',
          background: 'linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%)',
          color: 'white',
          textAlign: 'center',
        }}>
          <Avatar 
            size={64} 
            style={{ 
              background: 'rgba(255, 255, 255, 0.2)',
              marginBottom: 'var(--space-3)',
              fontSize: '24px',
              fontWeight: 700,
            }}
          >
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </Avatar>
          <Title 
            level={5} 
            style={{ 
              color: 'white', 
              margin: 0,
              marginBottom: 'var(--space-1)',
            }}
          >
            {user.name || 'کاربر میهمان'}
          </Title>
          <Text style={{ 
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '13px',
          }}>
            {user.email || 'مشتری گرامی'}
          </Text>
        </div>
      )}

      {/* Menu Content */}
      <div style={{ 
        flex: 1,
        padding: 'var(--space-4) 0',
        overflow: 'auto',
      }}>
        {/* Main Menu */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Text style={{
            fontSize: '11px',
            fontWeight: 700,
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            padding: '0 var(--space-4)',
            marginBottom: 'var(--space-2)',
            display: 'block',
          }}>
            منوی اصلی
          </Text>
          {mainMenuItems.map(renderMenuItem)}
        </div>

        <Divider style={{ margin: 'var(--space-2) var(--space-4)' }} />

        {/* Services Menu */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Text style={{
            fontSize: '11px',
            fontWeight: 700,
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            padding: '0 var(--space-4)',
            marginBottom: 'var(--space-2)',
            display: 'block',
          }}>
            خدمات
          </Text>
          {serviceMenuItems.map(renderMenuItem)}
        </div>

        <Divider style={{ margin: 'var(--space-2) var(--space-4)' }} />

        {/* Account Menu */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Text style={{
            fontSize: '11px',
            fontWeight: 700,
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            padding: '0 var(--space-4)',
            marginBottom: 'var(--space-2)',
            display: 'block',
          }}>
            حساب کاربری
          </Text>
          {accountMenuItems.map(renderMenuItem)}
        </div>

        {/* Logout */}
        {user && (
          <>
            <Divider style={{ margin: 'var(--space-2) var(--space-4)' }} />
            <div
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                margin: '0 var(--space-2)',
                background: 'rgba(255, 59, 48, 0.1)',
              }}
              className="hover:bg-red-50"
            >
              <div style={{
                fontSize: '20px',
                color: '#FF3B30',
                marginLeft: 'var(--space-3)',
              }}>
                <LogoutOutlined />
              </div>
              <div>
                <Text style={{ 
                  fontWeight: 600, 
                  color: '#FF3B30',
                  fontSize: '15px',
                }}>
                  خروج از حساب
                </Text>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}