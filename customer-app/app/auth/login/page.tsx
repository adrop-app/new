"use client"
import React, { useState, useEffect } from 'react'
import { Card, Form, Input, Button, Typography, Alert, Checkbox, Divider, App } from 'antd'
import { UserOutlined, PhoneOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import Link from 'next/link'

const { Title, Text } = Typography

export default function LoginPage() {
  const { message } = App.useApp()
  const router = useRouter()
  const { login, user, loading, error, fetchUser } = useAuthStore()
  const [remember, setRemember] = useState(true)

  useEffect(() => { fetchUser() }, [])
  useEffect(() => { if (user) router.push('/') }, [user])

  const onFinish = async (values: any) => {
    const ok = await login(values.contact, values.password, remember)
    if (ok) {
      message.success('با موفقیت وارد شدید')
      router.push('/')
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card style={{ width: 400, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>ورود</Title>
          <Text type="secondary">با شماره تلفن یا ایمیل وارد شوید</Text>
        </div>

        {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} />}
        
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item 
            name="contact" 
            label="شماره تلفن یا ایمیل" 
            rules={[
              { required: true, message: 'لطفاً شماره تلفن یا ایمیل وارد کنید' }
            ]}
          > 
            <Input 
              prefix={<PhoneOutlined />}
              placeholder="09123456789 یا email@example.com" 
              autoComplete="email" 
              size="large"
            />
          </Form.Item>
          <Form.Item 
            name="password" 
            label="رمز عبور" 
            rules={[
              { required: true, message: 'لطفاً رمز عبور را وارد کنید' },
              { min: 6, message: 'رمز عبور باید حداقل ۶ کاراکتر باشد' }
            ]}
            style={{ marginBottom: 8 }}
          >
            <Input.Password placeholder="حداقل ۶ کاراکتر" size="large" autoComplete="current-password" />
          </Form.Item>
          
          <Form.Item>
            <Checkbox checked={remember} onChange={e => setRemember(e.target.checked)}>
              مرا به خاطر بسپار
            </Checkbox>
          </Form.Item>
          
          <Form.Item style={{ marginBottom: 16 }}>
            <Button type="primary" htmlType="submit" block loading={loading} size="large">
              ورود
            </Button>
          </Form.Item>
        </Form>

        <Divider />

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">حساب کاربری ندارید؟ </Text>
          <Link href="/auth/register">ثبت نام</Link>
        </div>

        <Typography.Paragraph style={{ marginTop: 24, fontSize: 12, textAlign: 'center', color: '#888' }}>
          ورود ساده بدون نیاز به رمز عبور پیچیده
        </Typography.Paragraph>
      </Card>
    </div>
  )
}
