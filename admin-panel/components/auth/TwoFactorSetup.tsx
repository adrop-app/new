'use client'

import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Steps, 
  Button, 
  Form, 
  Input, 
  Select, 
  QRCode, 
  Typography, 
  Space, 
  message,
  Alert,
  Divider
} from 'antd'
import { 
  MobileOutlined, 
  MailOutlined, 
  QrcodeOutlined,
  SafetyOutlined,
  CheckCircleOutlined,
  CopyOutlined,
  DownloadOutlined
} from '@ant-design/icons'

const { Title, Text, Paragraph } = Typography
const { Option } = Select

interface TwoFactorSetupProps {
  userId?: string
  onSetupComplete?: (method: string, data: any) => void
  onCancel?: () => void
}

export default function TwoFactorSetup({ userId, onSetupComplete, onCancel }: TwoFactorSetupProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedMethod, setSelectedMethod] = useState<'sms' | 'email' | 'app'>('app')
  const [loading, setLoading] = useState(false)
  const [qrCode, setQrCode] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [verificationCode, setVerificationCode] = useState('')
  const [userContact, setUserContact] = useState('')
  const [isContactValid, setIsContactValid] = useState(false)
  const [userProfile, setUserProfile] = useState<any>(null)

  // بارگیری اطلاعات کاربر هنگام شروع
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const response = await fetch('/api/user/profile')
        if (response.ok) {
          const data = await response.json()
          setUserProfile(data.user)
          // اگر ایمیل یا شماره موجود است، از آن استفاده کن
          if (data.user.email) {
            setUserContact(data.user.email)
            setIsContactValid(true)
          }
        }
      } catch (error) {
        console.log('Could not load user profile')
      }
    }
    loadUserProfile()
  }, [])

  const methods = [
    {
      key: 'app',
      title: 'اپلیکیشن احراز هویت',
      description: 'استفاده از Google Authenticator یا اپلیکیشن‌های مشابه',
      icon: <QrcodeOutlined style={{ fontSize: '24px', color: '#1890ff' }} />,
      recommended: true
    },
    {
      key: 'sms',
      title: 'پیامک (SMS)',
      description: 'دریافت کد تأیید از طریق پیامک',
      icon: <MobileOutlined style={{ fontSize: '24px', color: '#52c41a' }} />,
      recommended: false
    },
    {
      key: 'email',
      title: 'ایمیل',
      description: 'دریافت کد تأیید از طریق ایمیل',
      icon: <MailOutlined style={{ fontSize: '24px', color: '#faad14' }} />,
      recommended: false
    }
  ]

  const steps = [
    {
      title: 'انتخاب روش',
      description: 'نوع احراز هویت دو مرحله‌ای را انتخاب کنید'
    },
    {
      title: selectedMethod === 'app' ? 'پیکربندی' : 'اطلاعات تماس',
      description: selectedMethod === 'app' 
        ? 'تنظیمات مربوط به روش انتخابی را انجام دهید'
        : 'شماره موبایل یا ایمیل خود را وارد کنید'
    },
    {
      title: 'تأیید',
      description: 'عملکرد صحیح را تأیید کنید'
    },
    {
      title: 'کدهای پشتیبان',
      description: 'کدهای پشتیبان را دانلود کنید'
    }
  ]

  const generateQRCode = async () => {
    try {
      setLoading(true)
      
      // تولید کلید مخفی کوتاه و معتبر
      const generateSecret = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
        let result = ''
        for (let i = 0; i < 16; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length))
        }
        return result
      }

      const secret = generateSecret()
      const issuer = 'A-DROP'
      const accountName = `user${userId || '123'}`
      
      // ایجاد URL کوتاه و معتبر برای QR Code
      const qrUrl = `otpauth://totp/${issuer}:${accountName}?secret=${secret}&issuer=${issuer}`
      
      // شبیه‌سازی API برای تولید QR Code
      const response = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          method: selectedMethod,
          userId: userId || 'user123'
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        setQrCode(data.qrCode || qrUrl)
        setSecretKey(data.secret || secret)
        setCurrentStep(1)
      } else {
        // فالبک برای حالت نمایش
        setQrCode(qrUrl)
        setSecretKey(secret)
        setCurrentStep(1)
      }
    } catch (error) {
      // فالبک برای حالت نمایش - کلید ساده و کوتاه
      const fallbackSecret = 'JBSWY3DPEHPK3PXP'
      const fallbackQR = `otpauth://totp/A-DROP:demo?secret=${fallbackSecret}&issuer=A-DROP`
      
      setQrCode(fallbackQR)
      setSecretKey(fallbackSecret)
      setCurrentStep(1)
      message.info('حالت نمایش - QR Code تولید شد')
    } finally {
      setLoading(false)
    }
  }

  const setupSMSOrEmail = async () => {
    // بررسی اعتبار شماره موبایل یا ایمیل
    if (selectedMethod === 'sms') {
      const phoneRegex = /^(\+98|0)?9\d{9}$/
      if (!phoneRegex.test(userContact)) {
        message.error('لطفاً شماره موبایل معتبر وارد کنید (مثال: 09123456789)')
        return
      }
    } else if (selectedMethod === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(userContact)) {
        message.error('لطفاً ایمیل معتبر وارد کنید')
        return
      }
    }

    try {
      setLoading(true)
      
      const response = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          method: selectedMethod,
          contact: userContact
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        setCurrentStep(2)
        message.success(`کد تأیید به ${selectedMethod === 'sms' ? 'شماره ' + userContact : 'ایمیل ' + userContact} ارسال شد`)
        if (data.note) {
          message.info(data.note)
        }
      } else {
        const error = await response.json()
        message.error(error.message || 'خطا در ارسال کد تأیید')
      }
    } catch (error) {
      message.error('خطا در ارسال کد تأیید')
    } finally {
      setLoading(false)
    }
  }

  const verifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      message.error('لطفاً کد 6 رقمی را وارد کنید')
      return
    }

    try {
      setLoading(true)
      
      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: verificationCode,
          method: selectedMethod,
          secret: selectedMethod === 'app' ? secretKey : undefined
        })
      })
      
      const data = await response.json()
      
      if (response.ok && data.success) {
        // تولید کدهای پشتیبان
        const codes = Array.from({length: 10}, () => 
          Math.random().toString(36).substring(2, 10).toUpperCase()
        )
        setBackupCodes(codes)
        setCurrentStep(3)
        message.success('احراز هویت دو مرحله‌ای با موفقیت فعال شد')
      } else {
        message.error(data.error || 'کد تأیید نامعتبر است')
      }
    } catch (error) {
      message.error('خطا در تأیید کد')
    } finally {
      setLoading(false)
    }
  }

  const copySecret = () => {
    navigator.clipboard.writeText(secretKey)
    message.success('کلید مخفی کپی شد')
  }

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'))
    message.success('کدهای پشتیبان کپی شدند')
  }

  const downloadBackupCodes = () => {
    const blob = new Blob([backupCodes.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'a-drop-backup-codes.txt'
    a.click()
    URL.revokeObjectURL(url)
    message.success('کدهای پشتیبان دانلود شدند')
  }

  const completeSetup = () => {
    onSetupComplete?.(selectedMethod, {
      secret: secretKey,
      backupCodes: backupCodes,
      verified: true,
      contact: userContact
    })
  }

  const renderMethodSelection = () => (
    <div>
      <Title level={4}>
        <SafetyOutlined /> انتخاب روش احراز هویت دو مرحله‌ای
      </Title>
      
      <Alert
        message="امنیت حساب کاربری"
        description="احراز هویت دو مرحله‌ای امنیت حساب شما را افزایش می‌دهد و از دسترسی غیرمجاز جلوگیری می‌کند."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {methods.map(method => (
          <Card
            key={method.key}
            className={selectedMethod === method.key ? 'ant-card-selected' : ''}
            style={{ 
              cursor: 'pointer',
              border: selectedMethod === method.key ? '2px solid #1890ff' : '1px solid #d9d9d9'
            }}
            onClick={() => setSelectedMethod(method.key as any)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {method.icon}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Text strong>{method.title}</Text>
                  {method.recommended && (
                    <span style={{ 
                      background: '#52c41a', 
                      color: 'white', 
                      padding: '2px 8px', 
                      borderRadius: '4px', 
                      fontSize: '12px' 
                    }}>
                      توصیه شده
                    </span>
                  )}
                </div>
                <Text type="secondary">{method.description}</Text>
              </div>
            </div>
          </Card>
        ))}
      </Space>

      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <Space>
          {onCancel && (
            <Button onClick={onCancel}>
              انصراف
            </Button>
          )}
          <Button 
            type="primary" 
            onClick={() => {
              if (selectedMethod === 'app') {
                generateQRCode()
              } else {
                setCurrentStep(1) // برو به مرحله وارد کردن شماره/ایمیل
              }
            }}
            loading={loading}
          >
            ادامه
          </Button>
        </Space>
      </div>
    </div>
  )

  const renderContactInput = () => (
    <div style={{ textAlign: 'center' }}>
      <Title level={4}>
        {selectedMethod === 'sms' ? <MobileOutlined /> : <MailOutlined />} 
        {selectedMethod === 'sms' ? ' شماره موبایل' : ' آدرس ایمیل'}
      </Title>
      
      <Alert
        message={selectedMethod === 'sms' ? 'شماره موبایل خود را وارد کنید' : 'آدرس ایمیل خود را وارد کنید'}
        description={
          selectedMethod === 'sms' 
            ? 'کد تأیید به این شماره ارسال خواهد شد' 
            : 'کد تأیید به این ایمیل ارسال خواهد شد'
        }
        type="info"
        showIcon
        style={{ marginBottom: '24px', textAlign: 'right' }}
      />

      <div style={{ maxWidth: '300px', margin: '0 auto 24px' }}>
        <Input
          placeholder={selectedMethod === 'sms' ? '09123456789' : 'your@email.com'}
          value={userContact}
          onChange={(e) => {
            setUserContact(e.target.value)
            // بررسی اعتبار آنی
            if (selectedMethod === 'sms') {
              const phoneRegex = /^(\+98|0)?9\d{9}$/
              setIsContactValid(phoneRegex.test(e.target.value))
            } else {
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
              setIsContactValid(emailRegex.test(e.target.value))
            }
          }}
          size="large"
          style={{ textAlign: 'center' }}
          status={userContact && !isContactValid ? 'error' : ''}
        />
        {userContact && !isContactValid && (
          <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
            {selectedMethod === 'sms' ? 'شماره موبایل نامعتبر' : 'ایمیل نامعتبر'}
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <Space>
          <Button onClick={() => setCurrentStep(0)}>
            بازگشت
          </Button>
          <Button 
            type="primary" 
            onClick={setupSMSOrEmail}
            loading={loading}
            disabled={!isContactValid}
          >
            ارسال کد تأیید
          </Button>
        </Space>
      </div>
    </div>
  )

  const renderAppSetup = () => (
    <div style={{ textAlign: 'center' }}>
      <Title level={4}>
        <QrcodeOutlined /> پیکربندی اپلیکیشن احراز هویت
      </Title>
      
      <Alert
        message="مراحل پیکربندی"
        description="1. اپلیکیشن Google Authenticator یا Microsoft Authenticator را نصب کنید
2. QR Code زیر را اسکن کنید یا کلید مخفی را وارد کنید
3. کد 6 رقمی تولید شده را در مرحله بعد وارد کنید"
        type="info"
        showIcon
        style={{ marginBottom: '24px', textAlign: 'right' }}
      />

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
        {qrCode && qrCode.length < 300 ? (
          <QRCode 
            value={qrCode} 
            size={200}
            errorLevel="M"
            includeMargin={false}
          />
        ) : (
          <div style={{ 
            width: '200px', 
            height: '200px', 
            border: '2px dashed #d9d9d9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <QrcodeOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />
            <Text type="secondary" style={{ textAlign: 'center', fontSize: '12px' }}>
              QR Code خیلی طولانی است<br/>
              از کلید مخفی استفاده کنید
            </Text>
          </div>
        )}
      </div>

      <Card size="small" style={{ marginBottom: '24px' }}>
        <Text strong>کلید مخفی (برای وارد کردن دستی):</Text>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <Input 
            value={secretKey} 
            readOnly 
            style={{ fontFamily: 'monospace' }}
          />
          <Button 
            icon={<CopyOutlined />} 
            onClick={copySecret}
            title="کپی کلید"
          />
        </div>
      </Card>

      <div style={{ textAlign: 'center' }}>
        <Space>
          <Button onClick={() => setCurrentStep(0)}>
            بازگشت
          </Button>
          <Button 
            type="primary" 
            onClick={() => setCurrentStep(2)}
          >
            اپلیکیشن را پیکربندی کردم
          </Button>
        </Space>
      </div>
    </div>
  )

  const renderVerification = () => (
    <div style={{ textAlign: 'center' }}>
      <Title level={4}>
        <CheckCircleOutlined /> تأیید عملکرد
      </Title>
      
      <Paragraph>
        {selectedMethod === 'app' 
          ? 'کد 6 رقمی نمایش داده شده در اپلیکیشن احراز هویت خود را وارد کنید:'
          : `کد 6 رقمی ارسال شده به ${selectedMethod === 'sms' ? userContact : userContact} را وارد کنید:`
        }
      </Paragraph>

      <div style={{ maxWidth: '200px', margin: '0 auto 24px' }}>
        <Input
          placeholder="کد 6 رقمی"
          value={verificationCode}
          onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          style={{ 
            textAlign: 'center', 
            fontSize: '18px', 
            letterSpacing: '2px',
            fontFamily: 'monospace'
          }}
          maxLength={6}
        />
      </div>

      <div style={{ textAlign: 'center' }}>
        <Space>
          <Button onClick={() => setCurrentStep(selectedMethod === 'app' ? 1 : 1)}>
            بازگشت
          </Button>
          <Button 
            type="primary" 
            onClick={verifyCode}
            loading={loading}
            disabled={verificationCode.length !== 6}
          >
            تأیید
          </Button>
        </Space>
      </div>
    </div>
  )

  const renderBackupCodes = () => (
    <div style={{ textAlign: 'center' }}>
      <Title level={4}>
        <DownloadOutlined /> کدهای پشتیبان
      </Title>
      
      <Alert
        message="مهم: کدهای پشتیبان را ذخیره کنید"
        description="این کدها در صورت از دست دادن دسترسی به روش اصلی احراز هویت، برای ورود به حساب استفاده می‌شوند. هر کد فقط یک بار قابل استفاده است."
        type="warning"
        showIcon
        style={{ marginBottom: '24px', textAlign: 'right' }}
      />

      <Card 
        size="small" 
        style={{ 
          marginBottom: '24px', 
          backgroundColor: '#fafafa',
          fontFamily: 'monospace'
        }}
      >
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '8px',
          textAlign: 'left'
        }}>
          {backupCodes.map((code, index) => (
            <div key={index}>{index + 1}. {code}</div>
          ))}
        </div>
      </Card>

      <Space style={{ marginBottom: '24px' }}>
        <Button 
          icon={<CopyOutlined />} 
          onClick={copyBackupCodes}
        >
          کپی کدها
        </Button>
        <Button 
          icon={<DownloadOutlined />} 
          onClick={downloadBackupCodes}
          type="primary"
        >
          دانلود فایل
        </Button>
      </Space>

      <div style={{ textAlign: 'center' }}>
        <Button 
          type="primary" 
          size="large"
          onClick={completeSetup}
          style={{ minWidth: '150px' }}
        >
          تکمیل راه‌اندازی
        </Button>
      </div>
    </div>
  )

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderMethodSelection()
      case 1:
        if (selectedMethod === 'app') {
          return renderAppSetup()
        } else {
          return renderContactInput()
        }
      case 2:
        return renderVerification()
      case 3:
        return renderBackupCodes()
      default:
        return renderMethodSelection()
    }
  }

  return (
    <Card title="راه‌اندازی احراز هویت دو مرحله‌ای" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <Steps 
        current={currentStep} 
        items={steps}
        style={{ marginBottom: '24px' }}
        size="small"
      />
      
      <Divider />
      
      {renderCurrentStep()}
    </Card>
  )
}
