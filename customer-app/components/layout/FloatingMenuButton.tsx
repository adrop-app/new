"use client"

import React from 'react'
import { Button } from 'antd'
import { OrderedListOutlined } from '@ant-design/icons'
import Link from 'next/link'

export default function FloatingMenuButton() {
  return (
    <Link href="/menu">
      <Button
        type="primary"
        shape="circle"
        size="large"
        icon={<OrderedListOutlined />}
        className="fab-modern"
        style={{
          position: 'fixed',
          bottom: '100px',
          left: '20px',
          width: '56px',
          height: '56px',
          zIndex: 999,
          background: 'linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%)',
          border: 'none',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px',
        }}
        title="مشاهده منو"
      />
    </Link>
  )
}