'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { 
  Card, 
  Typography, 
  Input, 
  Button, 
  Alert, 
  QRCode, 
  message, 
  Tag,
  Row,
  Col,
  Space,
  Form
} from 'antd'
import { 
  MobileOutlined, 
  MailOutlined, 
  SafetyOutlined, 
  QrcodeOutlined, 
  CheckCircleTwoTone,
  LockOutlined,
  DeleteOutlined
} from '@ant-design/icons'

const { Title, Paragraph, Text } = Typography

// Types
type Method = 'app' | 'sms' | 'email'

interface MultiTwoFactorSetupProps {
  onClose: () => void
}

interface TwoFAStore {
  app?: { 
    enabled: boolean
    secret?: string
    verified?: boolean 
  }
  sms?: { 
    enabled: boolean
    contact?: string
    verified?: boolean 
  }
  email?: { 
    enabled: boolean
    contact?: string
    verified?: boolean 
  }
}

interface MethodCardProps {
  method: Method
  store: TwoFAStore
  onSetup: (method: Method) => void
  onVerify: (method: Method) => void
  onDisable: (method: Method) => void
  loading: {
    setup: boolean
    disable: boolean
  }
}

// Utils
const load2FA = (): TwoFAStore => {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem('user2FA')
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const save2FA = (data: TwoFAStore): void => {
  try {
    localStorage.setItem('user2FA', JSON.stringify(data))
  } catch {
    console.error('Failed to save 2FA data to localStorage')
  }
}

// Validation
const validatePhone = (phone: string): boolean => /^(\+98|0)?9\d{9}$/.test(phone)
const validateEmail = (email: string): boolean => /[^@\s]+@[^@\s]+\.[^@\s]+/.test(email)
const validateCode = (code: string): boolean => /^\d{6}$/.test(code)

// Constants
const METHOD_CONFIG = {
  app: {
    icon: QrcodeOutlined,
    title: 'اپلیکیشن احراز هویت',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  sms: {
    icon: MobileOutlined,
    title: 'پیامک (SMS)',
    color: '#1890ff',
    bgColor: '#f0f9ff'
  },
  email: {
    icon: MailOutlined,
    title: 'ایمیل',
    color: '#722ed1',
    bgColor: '#faf5ff'
  }
} as const

// App Method Component
const AppMethodCard: React.FC<{
  store: TwoFAStore
  onSetup: () => void
  onVerify: (code: string) => void
  onDisable: (code: string) => void
  loading: { setup: boolean; disable: boolean }
  appSecret: string
  appQr: string
}> = ({ store, onSetup, onVerify, onDisable, loading, appSecret, appQr }) => {
  const [verifyCode, setVerifyCode] = useState('')
  const [disableCode, setDisableCode] = useState('')

  const config = METHOD_CONFIG.app
  const Icon = config.icon
  const isEnabled = store.app?.enabled
  const isVerified = store.app?.verified

  return (
    <Card
      className="h-full"
      title={
        <Space>
          <Icon style={{ color: config.color }} />
          <span>{config.title}</span>
        </Space>
      }
      extra={isVerified && (
        <Tag icon={<CheckCircleTwoTone twoToneColor={config.color} />} color="success">
          تایید شده
        </Tag>
      )}
      styles={{ 
        header: { 
          backgroundColor: config.bgColor, 
          borderBottom: `2px solid ${config.color}` 
        } 
      }}
    >
      <div className="min-h-[400px] flex flex-col">
        {!isEnabled ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <Icon className="text-6xl opacity-30" />
            <Button
              type="primary"
              size="large"
              loading={loading.setup}
              onClick={onSetup}
              className="w-full"
            >
              راه‌اندازی اپلیکیشن
            </Button>
          </div>
        ) : !isVerified ? (
          <div className="flex-1 space-y-6">
            {appQr && (
              <div className="text-center">
                <QRCode value={appQr} size={200} />
                <Text className="block mt-2 text-xs text-gray-500">
                  QR Code را با اپلیکیشن Google Authenticator اسکن کنید
                </Text>
              </div>
            )}
            
            <Form layout="vertical" onFinish={() => onVerify(verifyCode)}>
              <Form.Item
                label="کد تایید"
                validateStatus={verifyCode && !validateCode(verifyCode) ? 'error' : ''}
                help={verifyCode && !validateCode(verifyCode) ? 'کد باید 6 رقم باشد' : ''}
              >
                <Input
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="text-center text-lg font-mono"
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  disabled={!validateCode(verifyCode)}
                  className="w-full"
                >
                  تایید اپلیکیشن
                </Button>
              </Form.Item>
            </Form>
          </div>
        ) : (
          <div className="flex-1 space-y-4">
            <Alert
              type="success"
              message="اپلیکیشن احراز هویت فعال است"
              showIcon
            />
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <Text strong className="text-red-700 block mb-3">
                غیرفعال کردن اپلیکیشن
              </Text>
              <Form layout="vertical" onFinish={() => onDisable(disableCode)}>
                <Form.Item
                  label="کد فعلی اپلیکیشن"
                  validateStatus={disableCode && !validateCode(disableCode) ? 'error' : ''}
                  help={disableCode && !validateCode(disableCode) ? 'کد باید 6 رقم باشد' : ''}
                >
                  <Input
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="کد 6 رقمی"
                    className="text-center font-mono"
                    size="large"
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    type="primary"
                    danger
                    htmlType="submit"
                    loading={loading.disable}
                    disabled={!validateCode(disableCode)}
                    size="large"
                    className="w-full"
                    icon={<DeleteOutlined />}
                  >
                    غیرفعال کردن
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}

// SMS Method Component
const SmsMethodCard: React.FC<{
  store: TwoFAStore
  onSetup: (contact: string) => void
  onVerify: (code: string) => void
  onDisable: (code: string) => void
  loading: { setup: boolean; disable: boolean }
}> = ({ store, onSetup, onVerify, onDisable, loading }) => {
  const [contact, setContact] = useState('')
  const [verifyCode, setVerifyCode] = useState('')
  const [disableCode, setDisableCode] = useState('')

  const config = METHOD_CONFIG.sms
  const Icon = config.icon
  const isEnabled = store.sms?.enabled
  const isVerified = store.sms?.verified

  useEffect(() => {
    if (store.sms?.contact) {
      setContact(store.sms.contact)
    }
  }, [store.sms?.contact])

  return (
    <Card
      className="h-full"
      title={
        <Space>
          <Icon style={{ color: config.color }} />
          <span>{config.title}</span>
        </Space>
      }
      extra={isVerified && (
        <Tag icon={<CheckCircleTwoTone twoToneColor={config.color} />} color="success">
          تایید شده
        </Tag>
      )}
      styles={{ 
        header: { 
          backgroundColor: config.bgColor, 
          borderBottom: `2px solid ${config.color}` 
        } 
      }}
    >
      <div className="min-h-[400px] flex flex-col">
        {!isVerified ? (
          <div className="flex-1 space-y-4">
            <div className="text-center mb-4">
              <Icon className="text-6xl opacity-30" />
            </div>
            
            <Form layout="vertical" onFinish={() => onSetup(contact)}>
              <Form.Item
                label="شماره موبایل"
                validateStatus={contact && !validatePhone(contact) ? 'error' : ''}
                help={contact && !validatePhone(contact) ? 'شماره موبایل معتبر نیست' : ''}
              >
                <Input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="09123456789"
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading.setup}
                  disabled={!validatePhone(contact)}
                  size="large"
                  className="w-full"
                >
                  ارسال کد تایید
                </Button>
              </Form.Item>
            </Form>

            {isEnabled && (
              <div className="border-t pt-4">
                <Form layout="vertical" onFinish={() => onVerify(verifyCode)}>
                  <Form.Item
                    label="کد تایید پیامکی"
                    validateStatus={verifyCode && !validateCode(verifyCode) ? 'error' : ''}
                    help={verifyCode && !validateCode(verifyCode) ? 'کد باید 6 رقم باشد' : ''}
                  >
                    <Input
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="text-center font-mono"
                      size="large"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      disabled={!validateCode(verifyCode)}
                      size="large"
                      className="w-full"
                    >
                      تایید پیامک
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 space-y-4">
            <div className="text-center">
              <CheckCircleTwoTone twoToneColor={config.color} className="text-6xl mb-2" />
              <Paragraph type="success" strong>
                پیامک فعال شده برای: {contact}
              </Paragraph>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <Text strong className="text-red-700 block mb-3">
                غیرفعال کردن پیامک
              </Text>
              <Form layout="vertical" onFinish={() => onDisable(disableCode)}>
                <Form.Item
                  label="کد فعلی پیامک"
                  validateStatus={disableCode && !validateCode(disableCode) ? 'error' : ''}
                  help={disableCode && !validateCode(disableCode) ? 'کد باید 6 رقم باشد' : ''}
                >
                  <Input
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="کد 6 رقمی"
                    className="text-center font-mono"
                    size="large"
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    type="primary"
                    danger
                    htmlType="submit"
                    loading={loading.disable}
                    disabled={!validateCode(disableCode)}
                    size="large"
                    className="w-full"
                    icon={<DeleteOutlined />}
                  >
                    غیرفعال کردن
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}

// Email Method Component
const EmailMethodCard: React.FC<{
  store: TwoFAStore
  onSetup: (contact: string) => void
  onVerify: (code: string) => void
  onDisable: (code: string) => void
  loading: { setup: boolean; disable: boolean }
}> = ({ store, onSetup, onVerify, onDisable, loading }) => {
  const [contact, setContact] = useState('')
  const [verifyCode, setVerifyCode] = useState('')
  const [disableCode, setDisableCode] = useState('')

  const config = METHOD_CONFIG.email
  const Icon = config.icon
  const isEnabled = store.email?.enabled
  const isVerified = store.email?.verified

  useEffect(() => {
    if (store.email?.contact) {
      setContact(store.email.contact)
    }
  }, [store.email?.contact])

  return (
    <Card
      className="h-full"
      title={
        <Space>
          <Icon style={{ color: config.color }} />
          <span>{config.title}</span>
        </Space>
      }
      extra={isVerified && (
        <Tag icon={<CheckCircleTwoTone twoToneColor={config.color} />} color="success">
          تایید شده
        </Tag>
      )}
      styles={{ 
        header: { 
          backgroundColor: config.bgColor, 
          borderBottom: `2px solid ${config.color}` 
        } 
      }}
    >
      <div className="min-h-[400px] flex flex-col">
        {!isVerified ? (
          <div className="flex-1 space-y-4">
            <div className="text-center mb-4">
              <Icon className="text-6xl opacity-30" />
            </div>
            
            <Form layout="vertical" onFinish={() => onSetup(contact)}>
              <Form.Item
                label="آدرس ایمیل"
                validateStatus={contact && !validateEmail(contact) ? 'error' : ''}
                help={contact && !validateEmail(contact) ? 'آدرس ایمیل معتبر نیست' : ''}
              >
                <Input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="user@example.com"
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading.setup}
                  disabled={!validateEmail(contact)}
                  size="large"
                  className="w-full"
                >
                  ارسال کد تایید
                </Button>
              </Form.Item>
            </Form>

            {isEnabled && (
              <div className="border-t pt-4">
                <Form layout="vertical" onFinish={() => onVerify(verifyCode)}>
                  <Form.Item
                    label="کد تایید ایمیل"
                    validateStatus={verifyCode && !validateCode(verifyCode) ? 'error' : ''}
                    help={verifyCode && !validateCode(verifyCode) ? 'کد باید 6 رقم باشد' : ''}
                  >
                    <Input
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="text-center font-mono"
                      size="large"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      disabled={!validateCode(verifyCode)}
                      size="large"
                      className="w-full"
                    >
                      تایید ایمیل
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 space-y-4">
            <div className="text-center">
              <CheckCircleTwoTone twoToneColor={config.color} className="text-6xl mb-2" />
              <Paragraph type="success" strong>
                ایمیل فعال شده برای: {contact}
              </Paragraph>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <Text strong className="text-red-700 block mb-3">
                غیرفعال کردن ایمیل
              </Text>
              <Form layout="vertical" onFinish={() => onDisable(disableCode)}>
                <Form.Item
                  label="کد فعلی ایمیل"
                  validateStatus={disableCode && !validateCode(disableCode) ? 'error' : ''}
                  help={disableCode && !validateCode(disableCode) ? 'کد باید 6 رقم باشد' : ''}
                >
                  <Input
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="کد 6 رقمی"
                    className="text-center font-mono"
                    size="large"
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    type="primary"
                    danger
                    htmlType="submit"
                    loading={loading.disable}
                    disabled={!validateCode(disableCode)}
                    size="large"
                    className="w-full"
                    icon={<DeleteOutlined />}
                  >
                    غیرفعال کردن
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
// Main Component
export default function MultiTwoFactorSetup({ onClose }: MultiTwoFactorSetupProps) {
  // State
  const [store, setStore] = useState<TwoFAStore>({})
  const [appSecret, setAppSecret] = useState('')
  const [appQr, setAppQr] = useState('')
  
  // Loading states
  const [loading, setLoading] = useState({
    app: { setup: false, disable: false },
    sms: { setup: false, disable: false },
    email: { setup: false, disable: false }
  })

  // Initialize data
  useEffect(() => {
    const data = load2FA()
    
    // Force disable app authenticator if exists
    if (data.app) {
      const cleanedData = { ...data }
      delete cleanedData.app
      setStore(cleanedData)
      save2FA(cleanedData)
      message.info('اپلیکیشن احراز هویت غیرفعال شد')
    } else {
      setStore(data)
    }
  }, [])

  // Update loading state
  const updateLoading = (method: Method, type: 'setup' | 'disable', value: boolean) => {
    setLoading(prev => ({
      ...prev,
      [method]: { ...prev[method], [type]: value }
    }))
  }

  // API Handlers
  const handleSetup = async (method: Method, contact?: string) => {
    try {
      updateLoading(method, 'setup', true)

      const payload: any = { method }
      if (contact) payload.contact = contact

      const response = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'خطا در راه‌اندازی')

      // Update store based on method
      let nextStore: TwoFAStore

      switch (method) {
        case 'app':
          setAppSecret(data.manualEntryKey)
          setAppQr(data.qrCode)
          nextStore = {
            ...store,
            app: { enabled: true, secret: data.manualEntryKey, verified: false }
          }
          break

        case 'sms':
          nextStore = {
            ...store,
            sms: { enabled: true, contact, verified: false }
          }
          message.success('کد پیامکی ارسال شد. برای تست از 123456 استفاده کنید')
          break

        case 'email':
          nextStore = {
            ...store,
            email: { enabled: true, contact, verified: false }
          }
          message.success('کد ایمیل ارسال شد. برای تست از 123456 استفاده کنید')
          break

        default:
          throw new Error('روش نامعتبر')
      }

      setStore(nextStore)
      save2FA(nextStore)

    } catch (error: any) {
      message.error(error.message || 'خطا در راه‌اندازی')
    } finally {
      updateLoading(method, 'setup', false)
    }
  }

  const handleVerify = async (method: Method, code: string) => {
    try {
      if (!validateCode(code)) {
        message.error('کد 6 رقمی معتبر وارد کنید')
        return
      }

      const payload: any = { method, code }
      if (method === 'app') {
        payload.secret = appSecret || store.app?.secret
      }

      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'کد نامعتبر است')

      const nextStore: TwoFAStore = {
        ...store,
        [method]: { ...store[method as keyof TwoFAStore], verified: true }
      }

      setStore(nextStore)
      save2FA(nextStore)

      const methodName = {
        app: 'اپلیکیشن احراز هویت',
        sms: 'پیامک',
        email: 'ایمیل'
      }[method]

      message.success(`${methodName} با موفقیت تایید شد`)

    } catch (error: any) {
      message.error(error.message || 'خطا در تایید')
    }
  }

  const handleDisable = async (method: Method, code: string) => {
    try {
      if (!validateCode(code)) {
        message.error('کد 6 رقمی معتبر وارد کنید')
        return
      }

      updateLoading(method, 'disable', true)

      // Verify code first
      const verifyPayload: any = { method, code }
      if (method === 'app') {
        verifyPayload.secret = appSecret || store.app?.secret
      }

      const verifyResponse = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(verifyPayload)
      })

      if (!verifyResponse.ok) {
        const errorData = await verifyResponse.json()
        throw new Error(errorData.error || 'کد نامعتبر است')
      }

      // Disable method
      const disableResponse = await fetch('/api/auth/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method })
      })

      const data = await disableResponse.json()
      if (!disableResponse.ok) throw new Error(data.error || 'خطا در غیرفعال کردن')

      // Update store
      const nextStore: TwoFAStore = { ...store }
      delete nextStore[method]
      setStore(nextStore)
      save2FA(nextStore)

      // Clear app-specific data
      if (method === 'app') {
        setAppSecret('')
        setAppQr('')
      }

      const methodName = {
        app: 'اپلیکیشن احراز هویت',
        sms: 'پیامک',
        email: 'ایمیل'
      }[method]

      message.success(`${methodName} با موفقیت غیرفعال شد`)

    } catch (error: any) {
      message.error(error.message || 'خطا در غیرفعال کردن')
    } finally {
      updateLoading(method, 'disable', false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <Title level={2} className="mb-4">
          <SafetyOutlined className="mr-3 text-blue-600" />
          راه‌اندازی احراز هویت چندمرحله‌ای
        </Title>
        
        <Alert
          type="info"
          showIcon
          message="برای افزایش امنیت حساب کاربری"
          description="می‌توانید هر سه روش احراز هویت را فعال کنید. هنگام ورود باید کدهای مربوط به روش‌های فعال را وارد کنید."
          className="max-w-2xl mx-auto"
        />
      </div>

      {/* Method Cards */}
      <Row gutter={[24, 24]} className="mb-8">
        <Col xs={24} lg={8}>
          <AppMethodCard
            store={store}
            onSetup={() => handleSetup('app')}
            onVerify={(code) => handleVerify('app', code)}
            onDisable={(code) => handleDisable('app', code)}
            loading={loading.app}
            appSecret={appSecret}
            appQr={appQr}
          />
        </Col>
        
        <Col xs={24} lg={8}>
          <SmsMethodCard
            store={store}
            onSetup={(contact) => handleSetup('sms', contact)}
            onVerify={(code) => handleVerify('sms', code)}
            onDisable={(code) => handleDisable('sms', code)}
            loading={loading.sms}
          />
        </Col>
        
        <Col xs={24} lg={8}>
          <EmailMethodCard
            store={store}
            onSetup={(contact) => handleSetup('email', contact)}
            onVerify={(code) => handleVerify('email', code)}
            onDisable={(code) => handleDisable('email', code)}
            loading={loading.email}
          />
        </Col>
      </Row>

      {/* Footer */}
      <div className="text-center">
        <Space size="large">
          <Button size="large" onClick={onClose}>
            بستن
          </Button>
          
          {/* Status Summary */}
          <div className="text-sm text-gray-500">
            وضعیت: {' '}
            {[
              store.app?.verified && 'اپلیکیشن',
              store.sms?.verified && 'پیامک', 
              store.email?.verified && 'ایمیل'
            ].filter(Boolean).join(' + ') || 'هیچ روشی فعال نیست'}
          </div>
        </Space>
      </div>
    </div>
  )
}
