'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Modal, Card, Space, Typography, Input, Button, Alert, Tag, QRCode, App } from 'antd'
import { QrcodeOutlined, MobileOutlined, MailOutlined, ClockCircleOutlined, ReloadOutlined, CheckCircleTwoTone, SafetyOutlined } from '@ant-design/icons'

const { Paragraph, Text } = Typography

type Method = 'app' | 'sms' | 'email'

interface TwoFAStore {
  app?: { enabled: boolean; secret?: string; verified?: boolean }
  sms?: { enabled: boolean; contact?: string; verified?: boolean }
  email?: { enabled: boolean; contact?: string; verified?: boolean }
}

interface TwoFactorChallengeProps {
  open: boolean
  onCancel: () => void
  onComplete: () => void
}

const load2FA = (): TwoFAStore => {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem('user2FA')
    if (!raw) return {}
    return JSON.parse(raw) || {}
  } catch {
    return {}
  }
}

export default function TwoFactorChallenge({ open, onCancel, onComplete }: TwoFactorChallengeProps) {
  const { message } = App.useApp()
  const [store, setStore] = useState<TwoFAStore>({})
  const [appCode, setAppCode] = useState('')
  const [smsCode, setSmsCode] = useState('')
  const [emailCode, setEmailCode] = useState('')
  const [smsTimer, setSmsTimer] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const [loading, setLoading] = useState<{ [K in Method]?: boolean }>({})

  useEffect(() => {
    if (open) {
      const raw = load2FA() as any
      // Normalize legacy schema {enabled, method, secret, contact} -> per-method
      let normalized: TwoFAStore = raw
      if (!raw.app && !raw.sms && !raw.email && (raw.enabled !== undefined || raw.method)) {
        const m = raw.method as Method | undefined
        normalized = {
          app: m === 'app' ? { enabled: !!raw.enabled, secret: raw.secret, verified: false } : undefined,
          sms: m === 'sms' ? { enabled: !!raw.enabled, contact: raw.contact, verified: false } : undefined,
          email: m === 'email' ? { enabled: !!raw.enabled, contact: raw.contact, verified: false } : undefined,
        }
      }
      // Reset verified flags for this login session so user must enter fresh codes
      const sessionStore: TwoFAStore = {
        app: normalized.app?.enabled ? { ...normalized.app, verified: false } : normalized.app,
        sms: normalized.sms?.enabled ? { ...normalized.sms, verified: false } : normalized.sms,
        email: normalized.email?.enabled ? { ...normalized.email, verified: false } : normalized.email,
      }
      setStore(sessionStore)
      setAppCode('')
      setSmsCode('')
      setEmailCode('')
    }
  }, [open])

  useEffect(() => {
    if (smsTimer <= 0 && timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [smsTimer])

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current) }, [])

  const anyEnabled = useMemo(() => !!(store.app?.enabled || store.sms?.enabled || store.email?.enabled), [store])

  const startSmsTimer = () => {
    setSmsTimer(120)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => setSmsTimer((t) => t - 1), 1000)
  }

  const resend = async (method: Method) => {
    try {
      setLoading((s) => ({ ...s, [method]: true }))
      const contact = method === 'sms' ? store.sms?.contact : method === 'email' ? store.email?.contact : undefined
      const res = await fetch('/api/auth/2fa/setup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method, contact })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا')
      if (method === 'sms') startSmsTimer()
      message.success(method === 'sms' ? 'کد پیامکی ارسال شد (تست: 123456)' : 'کد ایمیل ارسال شد (تست: 123456)')
    } catch (e: any) {
      message.error(e.message || 'خطا در ارسال کد')
    } finally {
      setLoading((s) => ({ ...s, [method]: false }))
    }
  }

  const verify = async (method: Method) => {
    try {
      setLoading((s) => ({ ...s, [method]: true }))
      const code = method === 'app' ? appCode : method === 'sms' ? smsCode : emailCode
      if (!code || code.length !== 6) {
        message.error('کد 6 رقمی را وارد کنید')
        return
      }
      const payload: any = { method, code }
      if (method === 'app') payload.secret = store.app?.secret
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'کد نامعتبر است')
      const next: TwoFAStore = { ...store, [method]: { ...(store as any)[method], verified: true, enabled: true } }
      setStore(next)
      try { localStorage.setItem('user2FA', JSON.stringify(next)) } catch {}
      message.success('تایید شد')
    } catch (e: any) {
      message.error(e.message || 'خطا در تایید')
    } finally {
      setLoading((s) => ({ ...s, [method]: false }))
    }
  }

  const allRequiredVerified = useMemo(() => {
    const required: Method[] = ([] as Method[]).concat(
      store.app?.enabled ? ['app'] : [],
      store.sms?.enabled ? ['sms'] : [],
      store.email?.enabled ? ['email'] : [],
    )
    if (required.length === 0) return true
    return required.every((m) => (store as any)[m]?.verified)
  }, [store])

  return (
    <Modal
      title={<span><SafetyOutlined /> تایید احراز هویت چندمرحله‌ای</span>}
      open={open}
      onCancel={onCancel}
      onOk={onComplete}
      okButtonProps={{ disabled: !allRequiredVerified }}
      okText="ورود"
      closable={false}
      maskClosable={false}
  destroyOnHidden
      width={700}
      centered
    >
      {!anyEnabled && (
        <Alert type="warning" showIcon message="هیچ روشی فعال نشده است. ابتدا روش‌ها را در بخش امنیت فعال کنید." style={{ marginBottom: 16 }} />
      )}

      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        {store.app?.enabled && (
          <Card size="small" title={<span><QrcodeOutlined /> اپلیکیشن احراز هویت</span>} extra={store.app?.verified && <Tag color="success" icon={<CheckCircleTwoTone twoToneColor="#52c41a" />}>تایید شد</Tag>}>
            <Paragraph>کد ۶ رقمی اپ را وارد کنید:</Paragraph>
            <Space>
              <Input value={appCode} maxLength={6} onChange={(e) => setAppCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" style={{ width: 160, textAlign: 'center', fontFamily: 'monospace' }} />
              <Button type="primary" loading={!!loading.app} onClick={() => verify('app')} disabled={!!store.app?.verified}>تایید اپ</Button>
            </Space>
          </Card>
        )}

        {store.sms?.enabled && (
          <Card size="small" title={<span><MobileOutlined /> پیامک (SMS)</span>} extra={store.sms?.verified && <Tag color="success" icon={<CheckCircleTwoTone twoToneColor="#52c41a" />}>تایید شد</Tag>}>
            <Paragraph>ارسال کد به: <Text code>{store.sms?.contact}</Text></Paragraph>
            <Space wrap>
              <Button type="default" onClick={() => resend('sms')} loading={!!loading.sms} disabled={smsTimer > 0}>
                {smsTimer > 0 ? <><ClockCircleOutlined /> ارسال مجدد در {smsTimer}s</> : 'ارسال SMS'}
              </Button>
              <Button icon={<ReloadOutlined />} disabled={smsTimer === 0} onClick={() => setSmsTimer(0)}>لغو تایمر</Button>
            </Space>
            <div style={{ height: 8 }} />
            <Space>
              <Input value={smsCode} maxLength={6} onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ''))} placeholder="کد ۶ رقمی" style={{ width: 160, textAlign: 'center', fontFamily: 'monospace' }} />
              <Button type="primary" loading={!!loading.sms} onClick={() => verify('sms')} disabled={!!store.sms?.verified}>تایید پیامک</Button>
            </Space>
          </Card>
        )}

        {store.email?.enabled && (
          <Card size="small" title={<span><MailOutlined /> ایمیل</span>} extra={store.email?.verified && <Tag color="success" icon={<CheckCircleTwoTone twoToneColor="#52c41a" />}>تایید شد</Tag>}>
            <Paragraph>ارسال کد به: <Text code>{store.email?.contact}</Text></Paragraph>
            <Button type="default" onClick={() => resend('email')} loading={!!loading.email}>ارسال ایمیل</Button>
            <div style={{ height: 8 }} />
            <Space>
              <Input value={emailCode} maxLength={6} onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ''))} placeholder="کد ۶ رقمی" style={{ width: 160, textAlign: 'center', fontFamily: 'monospace' }} />
              <Button type="primary" loading={!!loading.email} onClick={() => verify('email')} disabled={!!store.email?.verified}>تایید ایمیل</Button>
            </Space>
          </Card>
        )}
      </Space>
    </Modal>
  )
}
