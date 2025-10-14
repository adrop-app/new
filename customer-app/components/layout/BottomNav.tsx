"use client"

import React from 'react'
import { Badge } from 'antd'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import HomeOutlined from '@ant-design/icons/HomeOutlined'
import OrderedListOutlined from '@ant-design/icons/OrderedListOutlined'
import ShoppingCartOutlined from '@ant-design/icons/ShoppingCartOutlined'
import UserOutlined from '@ant-design/icons/UserOutlined'
import MessageOutlined from '@ant-design/icons/MessageOutlined'
import { useCart } from '../../stores/cart'

interface NavItem {
  key: string
  href: string
  icon: React.ReactNode
  label: string
  badge?: number
}

export default function BottomNav() {
  const { state } = useCart()
  const pathname = usePathname()
  const cartCount = state.items.reduce((sum, item) => sum + item.quantity, 0)

  const navItems: NavItem[] = [
    {
      key: 'home',
      href: '/',
      icon: <HomeOutlined onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} />,
      label: 'خانه'
    },
    {
      key: 'menu',
      href: '/menu',
      icon: <OrderedListOutlined onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} />,
      label: 'منو'
    },
    {
      key: 'cart',
      href: '/cart',
      icon: <ShoppingCartOutlined onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} />,
      label: 'سبد خرید',
      badge: cartCount
    },
    {
      key: 'chat',
      href: '/ai',
      icon: <MessageOutlined onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} />,
      label: 'چت'
    },
    {
      key: 'profile',
      href: '/profile',
      icon: <UserOutlined onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} />,
      label: 'پروفایل'
    }
  ]

  return (
    <nav style={{
      background: 'transparent',
      padding: 'var(--space-3) var(--space-4)',
      paddingBottom: 'calc(var(--space-3) + env(safe-area-inset-bottom))',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        maxWidth: 500,
        margin: '0 auto',
        gap: 'var(--space-2)',
      }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href))
          
          return (
            <Link
              key={item.key}
              href={item.href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-2)',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                minWidth: '60px',
                position: 'relative',
                background: isActive ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                transform: isActive ? 'translateY(-2px)' : 'none',
              }}
              className="bottom-nav-item"
            >
              {/* Icon with Badge */}
              <div style={{
                position: 'relative',
                marginBottom: 'var(--space-1)',
                fontSize: '20px',
                color: isActive ? 'var(--primary-500)' : 'var(--text-secondary)',
                transition: 'all 0.2s ease',
              }}>
                {item.badge && item.badge > 0 ? (
                  <Badge 
                    count={item.badge} 
                    size="small"
                    offset={[8, -8]}
                    style={{
                      background: 'var(--primary-500)',
                      border: '2px solid white',
                      fontSize: '10px',
                      fontWeight: 600,
                    }}
                  >
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </div>

              {/* Label */}
              <span style={{
                fontSize: '11px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--primary-500)' : 'var(--text-secondary)',
                textAlign: 'center',
                lineHeight: 1.2,
                transition: 'all 0.2s ease',
              }}>
                {item.label}
              </span>

              {/* Active Indicator */}
              {isActive && (
                <div style={{
                  position: 'absolute',
                  bottom: '-6px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '20px',
                  height: '3px',
                  background: 'var(--primary-500)',
                  borderRadius: 'var(--radius-full)',
                  animation: 'slideUp 0.2s ease-out',
                }} />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
