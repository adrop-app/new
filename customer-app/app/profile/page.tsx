"use client"

import React, { useState, useEffect } from 'react'
import { Card, Form, Input, Button, Divider, List, Modal, Row, Col, Tag, Empty, App } from 'antd'
import { 
  UserOutlined, 
  PhoneOutlined, 
  EnvironmentOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  HomeOutlined,
  MailOutlined
} from '@ant-design/icons'
import { Typography } from 'antd'

const { Title, Text } = Typography

interface Address {
  id: string
  title: string
  fullAddress: string
  city: string
  zipCode?: string
  isDefault: boolean
}

export default function ProfilePage() {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [addressForm] = Form.useForm()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [isAddressModalVisible, setIsAddressModalVisible] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)

  useEffect(() => {
    loadProfile()
    loadAddresses()
  }, [])

  const loadProfile = () => {
    try {
      const raw = localStorage.getItem('adrop-profile')
      if (raw) form.setFieldsValue(JSON.parse(raw))
    } catch {}
  }

  const loadAddresses = () => {
    try {
      const savedAddresses = localStorage.getItem('customer_addresses')
      if (savedAddresses) {
        setAddresses(JSON.parse(savedAddresses))
      }
    } catch (error) {
      console.error('Error loading addresses:', error)
    }
  }

  const onSave = () => {
    try {
      const values = form.getFieldsValue()
      localStorage.setItem('adrop-profile', JSON.stringify(values))
      message.success('پروفایل ذخیره شد')
    } catch {}
  }

  const saveAddress = (values: any) => {
    const newAddress: Address = {
      id: editingAddress?.id || Date.now().toString(),
      title: values.title,
      fullAddress: values.fullAddress,
      city: values.city,
      zipCode: values.zipCode,
      isDefault: values.isDefault || false
    }

    let updatedAddresses: Address[]
    
    if (editingAddress) {
      updatedAddresses = addresses.map(addr => 
        addr.id === editingAddress.id ? newAddress : addr
      )
    } else {
      updatedAddresses = [...addresses, newAddress]
    }

    if (newAddress.isDefault) {
      updatedAddresses = updatedAddresses.map(addr => ({
        ...addr,
        isDefault: addr.id === newAddress.id
      }))
    }

    setAddresses(updatedAddresses)
    localStorage.setItem('customer_addresses', JSON.stringify(updatedAddresses))
    
    message.success(editingAddress ? 'آدرس ویرایش شد' : 'آدرس اضافه شد')
    setIsAddressModalVisible(false)
    setEditingAddress(null)
    addressForm.resetFields()
  }

  const deleteAddress = (addressId: string) => {
    const updatedAddresses = addresses.filter(addr => addr.id !== addressId)
    setAddresses(updatedAddresses)
    localStorage.setItem('customer_addresses', JSON.stringify(updatedAddresses))
    message.success('آدرس حذف شد')
  }

  const setDefaultAddress = (addressId: string) => {
    const updatedAddresses = addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === addressId
    }))
    setAddresses(updatedAddresses)
    localStorage.setItem('customer_addresses', JSON.stringify(updatedAddresses))
    message.success('آدرس پیش‌فرض تغییر کرد')
  }

  const openAddressModal = (address?: Address) => {
    if (address) {
      setEditingAddress(address)
      addressForm.setFieldsValue(address)
    } else {
      setEditingAddress(null)
      addressForm.resetFields()
    }
    setIsAddressModalVisible(true)
  }

  return (
    <main style={{ padding: 16 }}>
      <Card title="اطلاعات شخصی" style={{ marginBottom: 16 }}>
        <Form layout="vertical" form={form} onFinish={onSave}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="نام و نام خانوادگی" name="name">
                <Input prefix={<UserOutlined />} placeholder="نام شما" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="شماره موبایل" name="phone">
                <Input prefix={<PhoneOutlined />} placeholder="09xx xxx xxxx" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="ایمیل (اختیاری)" name="email">
                <Input prefix={<MailOutlined />} placeholder="example@email.com" />
              </Form.Item>
            </Col>
          </Row>
          <Button htmlType="submit" type="primary">ذخیره تغییرات</Button>
        </Form>
      </Card>

      <Card 
        title="آدرس‌های من" 
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => openAddressModal()}
          >
            آدرس جدید
          </Button>
        }
      >
        {addresses.length === 0 ? (
          <Empty 
            description="آدرسی ثبت نشده است"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <List
            dataSource={addresses}
            renderItem={(address) => (
              <List.Item
                actions={[
                  !address.isDefault && (
                    <Button 
                      key="default" 
                      type="link" 
                      onClick={() => setDefaultAddress(address.id)}
                    >
                      انتخاب به عنوان پیش‌فرض
                    </Button>
                  ),
                  <Button 
                    key="edit" 
                    type="link" 
                    icon={<EditOutlined />}
                    onClick={() => openAddressModal(address)}
                  >
                    ویرایش
                  </Button>,
                  <Button 
                    key="delete" 
                    type="link" 
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => deleteAddress(address.id)}
                  >
                    حذف
                  </Button>
                ].filter(Boolean)}
              >
                <List.Item.Meta
                  avatar={<EnvironmentOutlined style={{ fontSize: '20px', color: '#1890ff' }} />}
                  title={
                    <div className="flex items-center gap-2">
                      <span>{address.title}</span>
                      {address.isDefault && (
                        <Tag color="green" icon={<HomeOutlined />}>
                          پیش‌فرض
                        </Tag>
                      )}
                    </div>
                  }
                  description={
                    <div>
                      <div>{address.fullAddress}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {address.city}
                        {address.zipCode && ` - کد پستی: ${address.zipCode}`}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <Modal
        title={editingAddress ? 'ویرایش آدرس' : 'آدرس جدید'}
        open={isAddressModalVisible}
        onCancel={() => {
          setIsAddressModalVisible(false)
          setEditingAddress(null)
          addressForm.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={addressForm}
          layout="vertical"
          onFinish={saveAddress}
        >
          <Form.Item
            name="title"
            label="عنوان آدرس"
            rules={[{ required: true, message: 'عنوان آدرس را وارد کنید' }]}
          >
            <Input placeholder="مثل: منزل، محل کار، ..." />
          </Form.Item>

          <Form.Item
            name="fullAddress"
            label="آدرس کامل"
            rules={[{ required: true, message: 'آدرس کامل را وارد کنید' }]}
          >
            <Input.TextArea 
              placeholder="آدرس کامل شامل خیابان، کوچه، پلاک و واحد"
              rows={3}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="city"
                label="شهر"
                rules={[{ required: true, message: 'شهر را وارد کنید' }]}
              >
                <Input placeholder="شهر" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="zipCode"
                label="کد پستی"
              >
                <Input placeholder="کد پستی 10 رقمی" maxLength={10} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="isDefault"
            valuePropName="checked"
          >
            <input type="checkbox" className="ml-2" />
            <span>به عنوان آدرس پیش‌فرض انتخاب شود</span>
          </Form.Item>

          <Form.Item>
            <div className="flex gap-2 justify-end">
              <Button onClick={() => setIsAddressModalVisible(false)}>
                انصراف
              </Button>
              <Button type="primary" htmlType="submit">
                ذخیره
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </main>
  )
}
