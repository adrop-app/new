'use client'

import React, { useState } from 'react'
import { 
  Modal, 
  Input, 
  Button, 
  message,
  Alert,
  Typography
} from 'antd'
import { SafetyOutlined } from '@ant-design/icons'

const { Text, Paragraph } = Typography

interface TwoFactorDisableProps {
  isVisible: boolean
  onDisable: () => void
  onCancel: () => void
  userSecret?: string
  method: 'app' | 'sms' | 'email' | null
}

export default function TwoFactorDisable({ 
  isVisible, 
  onDisable, 
  onCancel, 
  userSecret,
  method 
}: TwoFactorDisableProps) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)

  const handleDisable = async () => {
    if (!code || code.length !== 6) {
      message.error('لطفاً کد 6 رقمی را وارد کنید')
      return
    }

    try {
      setLoading(true)
      
      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: code,
          method: method,
          secret: method === 'app' ? userSecret : undefined
        })
      })
      
      const data = await response.json()
      
      if (response.ok && data.success) {
        message.success('احراز هویت دو مرحله‌ای غیرفعال شد')
        onDisable()
        setCode('')
      } else {
        message.error(data.error || 'کد تأیید نامعتبر است')
      }
    } catch (error) {
      message.error('خطا در تأیید کد')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setCode('')
    onCancel()
  }

  return (
    <Modal
      title={
        <span>
          <SafetyOutlined /> غیرفعال‌سازی احراز هویت دو مرحله‌ای
        </span>
      }
      open={isVisible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          انصراف
        </Button>,
        <Button 
          key="disable" 
          type="primary" 
          danger
          loading={loading}
          onClick={handleDisable}
          disabled={code.length !== 6}
        >
          غیرفعال کردن
        </Button>
      ]}
      centered
    >
      <Alert
        message="تأیید هویت مورد نیاز"
        description="برای غیرفعال کردن احراز هویت دو مرحله‌ای، لطفاً کد تأیید فعلی خود را وارد کنید."
        type="warning"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Paragraph>
        {method === 'app' 
          ? 'کد 6 رقمی نمایش داده شده در اپلیکیشن احراز هویت خود را وارد کنید:'
          : method === 'sms'
            ? 'کد 6 رقمی ارسال شده به شماره تلفن خود را وارد کنید:'
            : method === 'email'
              ? 'کد 6 رقمی ارسال شده به ایمیل خود را وارد کنید:'
              : 'کد 6 رقمی احراز هویت خود را وارد کنید:'
        }
      </Paragraph>

      <Input
        placeholder="کد 6 رقمی"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        style={{ 
          textAlign: 'center', 
          fontSize: '18px', 
          letterSpacing: '2px',
          fontFamily: 'monospace'
        }}
        maxLength={6}
        autoFocus
      />
    </Modal>
  )
}
