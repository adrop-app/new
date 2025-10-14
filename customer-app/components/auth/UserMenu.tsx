"use client"
import React, { useState, useEffect } from 'react'
import { Dropdown, Button, MenuProps } from 'antd'
import { useAuthStore } from '@/stores/auth-store'
import { UserOutlined, LogoutOutlined } from '@ant-design/icons'
import Link from 'next/link'

export function UserMenu() {
  const { user, logout } = useAuthStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Always render same structure on server to avoid hydration mismatch
  if (!mounted) {
    return (
      <Button 
        loading 
        shape="circle" 
        icon={<UserOutlined />}
        style={{
          color: 'var(--text-secondary)',
          border: 'none',
          background: 'var(--surface)',
          boxShadow: 'var(--shadow-sm)',
        }}
      />
    )
  }

  if (!user) {
    return (
      <Link href="/auth/login">
        <Button icon={<UserOutlined />}>ورود</Button>
      </Link>
    )
  }

  const items: MenuProps['items'] = [
    { key: 'profile', label: <span>{user.name}</span>, disabled: true },
    { type: 'divider' },
    { 
      key: 'logout', 
      label: <span style={{ color: 'red' }}>خروج</span>, 
      icon: <LogoutOutlined />, 
      onClick: () => logout() 
    }
  ]

  return (
    <Dropdown menu={{ items }} placement="bottomRight" trigger={["click"]}>
      <Button icon={<UserOutlined />}>
        {user.name?.split(' ')[0] || 'کاربر'}
      </Button>
    </Dropdown>
  )
}
