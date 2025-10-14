"use client"

import React, { useState } from 'react'
import { Card, Form, Input, Button, Typography, Divider, App, Alert } from 'antd'
import { UserOutlined, PhoneOutlined, MailOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'

// Registration now delegates entirely to auth-store logic
import Link from 'next/link'

const { Title, Text } = Typography

export default function RegisterPage() {
  const { message } = App.useApp()
  const router = useRouter()
  const { register: registerUser, loading, error } = useAuthStore()
  
  const onFinish = async (values: { name: string; contact: string; password: string }) => {
    // تشخیص نوع تماس (ایمیل یا تلفن) در auth-store انجام می‌شود
    const ok = await registerUser(values.name, values.contact, values.password)
    if (ok) {
      message.success('ثبت نام با موفقیت انجام شد!')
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
          <Title level={3} style={{ margin: 0 }}>ثبت نام</Title>
          <Text type="secondary">اطلاعات پایه خود را وارد کنید</Text>
        </div>

        {error && (
          <Alert type="error" showIcon style={{ marginBottom: 16 }} message={error} />
        )}

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="name"
            label="نام و نام خانوادگی"
            rules={[
              { required: true, message: 'لطفاً نام خود را وارد کنید' },
              { min: 2, message: 'نام باید حداقل ۲ حرف باشد' }
            ]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="مثال: علی احمدی" 
              size="large"
            />
          </Form.Item>
          <Form.Item
            name="contact"
            label="شماره تلفن یا ایمیل"
            rules={[
              { required: true, message: 'لطفاً شماره تلفن یا ایمیل وارد کنید' },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve()
                  const phoneRegex = /^(\+98|0)?9\d{9}$/
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                  if (phoneRegex.test(value) || emailRegex.test(value)) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('لطفاً شماره تلفن معتبر (09xxxxxxxxx) یا ایمیل معتبر وارد کنید'))
                }
              }
            ]}
          >
            <Input 
              prefix={<PhoneOutlined />} 
              placeholder="09123456789 یا email@example.com" 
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
            hasFeedback
          >
            <Input.Password placeholder="حداقل ۶ کاراکتر" size="large" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 16 }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              size="large"
              loading={loading}
            >
              ثبت نام
            </Button>
          </Form.Item>

          <Divider />

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">قبلاً ثبت نام کرده‌اید؟ </Text>
            <Link href="/auth/login">ورود</Link>
          </div>
        </Form>
      </Card>
    </div>
  )
}