"use client"

import React, { useState } from 'react'
import { Layout, Space, Typography, Badge, Button, Drawer } from 'antd'
import Link from 'next/link'
import { ShoppingCartOutlined, MessageOutlined, MenuOutlined } from '@ant-design/icons'
import Image from 'next/image'
import { useBranding } from '@/components/branding/BrandingContext'
import { UserMenu } from '@/components/auth/UserMenu'
import { getImageUrl } from '@/lib/api'
import SidebarContent from './SidebarContent'
import { useCart } from '@/stores/cart'

const { Header } = Layout

export default function AppHeader() {
  const { branding } = useBranding()
  const { state } = useCart()
  const name = branding?.name?.trim() || ''
  const logoUrl = branding?.logo ? getImageUrl(branding.logo) : ''
  const faviconUrl = branding?.favicon ? getImageUrl(branding.favicon) : ''
  const [menuVisible, setMenuVisible] = useState(false)
  
  // Calculate total items in cart
  const cartCount = state.items.reduce((total, item) => total + item.quantity, 0)
  
  return (
    <>
      <Header
        style={{
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          borderBottom: '1px solid var(--secondary-100)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          paddingInline: 'var(--space-3)',
          height: 64,
          lineHeight: '1',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <div
          className="app-shell"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 'var(--space-4)'
          }}
        >
          {/* LEFT: Hamburger, Login, Chat, Cart */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'flex-start', 
            gap: 'var(--space-2)' 
          }}>
            <Space size={8} align="center">
              {/* منوی همبرگری */}
              <Button
                aria-label="باز کردن منو"
                type="text"
                shape="circle"
                size="large"
                icon={<MenuOutlined />}
                onClick={() => setMenuVisible(true)}
                style={buttonStyle}
                className="hover:shadow-md hover:scale-105"
              />
              
              {/* ورود */}
              <UserMenu />
              
              {/* چت */}
              <Link href="/ai">
                <Button
                  aria-label="گفتگو هوش مصنوعی"
                  type="text"
                  shape="circle"
                  size="large"
                  icon={<MessageOutlined />}
                  style={buttonStyle}
                  className="hover:shadow-md hover:scale-105"
                />
              </Link>
              
              {/* سبد خرید */}
              <Link href="/cart">
                <Button
                  aria-label="سبد خرید"
                  type="text"
                  shape="circle"
                  size="large"
                  style={buttonStyle}
                  className="hover:shadow-md hover:scale-105"
                >
                  <Badge
                    count={cartCount}
                    size="small"
                    offset={[8, -8]}
                    style={{
                      background: 'var(--primary-500)',
                      border: '2px solid white',
                      fontSize: '10px',
                      fontWeight: 600
                    }}
                  >
                    <ShoppingCartOutlined style={{ fontSize: 18 }} />
                  </Badge>
                </Button>
              </Link>
            </Space>
          </div>

          {/* RIGHT: Restaurant Name + Logo */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--space-3)' }}>
            <Link
              href="/"
              style={{
                textDecoration: 'none'
              }}
              className="hover:scale-105"
            >
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography.Title
                  level={4}
                  style={{
                    margin: 0,
                    color: 'var(--text-primary)',
                    fontWeight: 700,
                    fontSize: '18px',
                    lineHeight: 1.2
                  }}
                >
                  {name}
                </Typography.Title>
                {name && (
                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--text-secondary)',
                      fontWeight: 500,
                      marginTop: '-2px'
                    }}
                  >
                    رستوران آنلاین
                  </div>
                )}
              </div>
            </Link>
            
            <Link
              href="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none'
              }}
              className="hover:scale-105"
            >
              {logoUrl || faviconUrl ? (
                <div
                  style={{
                    position: 'relative',
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    background: 'var(--surface)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <Image
                    src={logoUrl || faviconUrl}
                    alt={name || 'logo'}
                    width={40}
                    height={40}
                    priority
                    style={{
                      borderRadius: 'var(--radius-md)',
                      objectFit: logoUrl ? 'cover' : 'contain',
                      padding: logoUrl ? 0 : 4
                    }}
                  />
                </div>
              ) : (
                <div style={{ width: 40, height: 40 }} />
              )}
            </Link>
          </div>
        </div>
      </Header>

      <Drawer
        title="منو"
        placement="right"
        onClose={() => setMenuVisible(false)}
        open={menuVisible}
        width={320}
        styles={{
          body: { padding: 0 },
          header: {
            background: 'var(--primary-500)',
            color: 'white',
            borderBottom: 'none'
          }
        }}
      >
        <SidebarContent onMenuClick={() => setMenuVisible(false)} />
      </Drawer>
    </>
  )
}

const buttonStyle: React.CSSProperties = {
  color: 'var(--text-secondary)',
  border: 'none',
  background: 'var(--surface)',
  boxShadow: 'var(--shadow-sm)',
  transition: 'all 0.2s ease'
}
