import React, { useState, useRef } from 'react'
import { ProTable, ProForm, ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit, ProFormSwitch } from '@ant-design/pro-components'
import { Button, Modal, Tag, Space, Popconfirm, Progress, App } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons'
import type { ActionType, ProColumns } from '@ant-design/pro-components'
import FormCalendar from '@/components/common/A-Calendar/FormCalendar'

interface Coupon {
  id: string
  code: string
  name: string
  description?: string
  type: string
  value: number
  minOrder?: number
  maxDiscount?: number
  usageLimit?: number
  userUsageLimit: number
  usedCount: number
  validFrom?: string
  validTo?: string
  active: boolean
  categories: string
  products: string
  excludeProducts: string
  isTestData: boolean
  createdBy?: string
  createdAt: string
  updatedAt: string
}

const MarketingCoupons: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
  const actionRef = useRef<ActionType>()
  const [form] = ProForm.useForm()
  const { message } = App.useApp()

  const handleSave = async (values: any) => {
    try {
      const method = editingCoupon ? 'PUT' : 'POST'
      const url = editingCoupon ? `/api/marketing/coupons/${editingCoupon.id}` : '/api/marketing/coupons'
      
      const body = { ...values }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const result = await response.json()

      if (result.success) {
        message.success(result.message)
        setModalVisible(false)
        setEditingCoupon(null)
        form.resetFields()
        actionRef.current?.reload()
      } else {
        message.error(result.error)
      }
    } catch (error) {
      message.error('خطا در ذخیره کوپن')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/coupons/${id}`, {
        method: 'DELETE'
      })

      const result = await response.json()

      if (result.success) {
        message.success(result.message)
        actionRef.current?.reload()
      } else {
        message.error(result.error)
      }
    } catch (error) {
      message.error('خطا در حذف کوپن')
    }
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    message.success('کد کوپن کپی شد')
  }

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let result = ''
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    form.setFieldValue('code', result)
  }

  const getTypeText = (type: string): string => {
    const texts: Record<string, string> = {
      'PERCENTAGE': 'درصدی',
      'FIXED_AMOUNT': 'مبلغ ثابت',
      'FREE_SHIPPING': 'ارسال رایگان'
    }
    return texts[type] || type
  }

  const getTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      'PERCENTAGE': 'blue',
      'FIXED_AMOUNT': 'green',
      'FREE_SHIPPING': 'orange'
    }
    return colors[type] || 'default'
  }

  const isExpired = (validTo?: string) => {
    if (!validTo) return false
    return new Date(validTo) < new Date()
  }

  const columns: ProColumns<Coupon>[] = [
    {
      title: 'کد و نام',
      key: 'codeAndName',
      render: (_, record) => (
        <div>
          <div className="font-mono font-bold text-lg flex items-center gap-2">
            {record.code}
            <Button
              size="small"
              type="text"
              icon={<CopyOutlined />}
              onClick={() => handleCopyCode(record.code)}
              title="کپی کد"
            />
          </div>
          <div className="text-gray-600">{record.name}</div>
          {record.description && (
            <div className="text-gray-500 text-sm">{record.description}</div>
          )}
        </div>
      )
    },
    {
      title: 'نوع تخفیف',
      dataIndex: 'type',
      key: 'type',
      render: (type: string, record: Coupon) => (
        <div>
          <Tag color={getTypeColor(type)}>{getTypeText(type)}</Tag>
          <div className="text-sm">
            {type === 'PERCENTAGE' ? `${record.value}%` : 
             type === 'FIXED_AMOUNT' ? `${record.value.toLocaleString()} ﷼` : 
             'ارسال رایگان'}
          </div>
          {record.maxDiscount && type === 'PERCENTAGE' && (
            <div className="text-xs text-gray-500">
              حداکثر: {record.maxDiscount.toLocaleString()} ﷼
            </div>
          )}
        </div>
      )
    },
    {
      title: 'شرایط',
      key: 'conditions',
      render: (_, record) => (
        <div className="text-sm">
          {record.minOrder && (
            <div>حداقل خرید: {record.minOrder.toLocaleString()} ﷼</div>
          )}
          <div>محدودیت کاربر: {record.userUsageLimit}</div>
          {record.usageLimit && (
            <div>محدودیت کل: {record.usageLimit.toLocaleString()}</div>
          )}
        </div>
      )
    },
    {
      title: 'استفاده',
      key: 'usage',
      render: (_, record) => {
        const usagePercent = record.usageLimit 
          ? (record.usedCount / record.usageLimit) * 100 
          : 0
        
        return (
          <div>
            <div className="text-sm mb-1">
              {record.usedCount.toLocaleString()} 
              {record.usageLimit && ` / ${record.usageLimit.toLocaleString()}`}
            </div>
            {record.usageLimit && (
              <Progress 
                percent={usagePercent} 
                size="small" 
                status={usagePercent >= 100 ? 'exception' : 'active'}
                showInfo={false}
              />
            )}
          </div>
        )
      }
    },
    {
      title: 'اعتبار',
      key: 'validity',
      render: (_, record) => {
        const expired = isExpired(record.validTo)
        
        return (
          <div className="text-sm">
            {record.validFrom && (
              <div>از: {new Date(record.validFrom).toLocaleDateString('fa-IR')}</div>
            )}
            {record.validTo && (
              <div className={expired ? 'text-red-500' : ''}>
                تا: {new Date(record.validTo).toLocaleDateString('fa-IR')}
                {expired && ' (منقضی)'}
              </div>
            )}
            {!record.validFrom && !record.validTo && 'نامحدود'}
          </div>
        )
      }
    },
    {
      title: 'وضعیت',
      dataIndex: 'active',
      key: 'active',
      render: (active, record) => {
        const expired = isExpired(record.validTo)
        let status = 'فعال'
        let color = 'green'
        
        if (!active) {
          status = 'غیرفعال'
          color = 'red'
        } else if (expired) {
          status = 'منقضی'
          color = 'orange'
        }
        
        return <Tag color={color}>{status}</Tag>
      }
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingCoupon(record)
                  const normalizeDate = (d?: string) => (d ? d.substring(0, 10) : '')
              form.setFieldsValue({
                code: record.code,
                name: record.name,
                description: record.description,
                type: record.type,
                value: record.value,
                minOrder: record.minOrder,
                maxDiscount: record.maxDiscount,
                usageLimit: record.usageLimit,
                userUsageLimit: record.userUsageLimit,
                    validFrom: normalizeDate(record.validFrom),
                    validTo: normalizeDate(record.validTo),
                active: record.active
              })
              setModalVisible(true)
            }}
          >
            ویرایش
          </Button>

          <Popconfirm
            title="آیا از حذف این کوپن اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="بله"
            cancelText="خیر"
          >
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              حذف
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <ProTable<Coupon>
        columns={columns}
        actionRef={actionRef}
        request={async (params) => {
          const response = await fetch(`/api/marketing/coupons?page=${params.current}&limit=${params.pageSize}`)
          const result = await response.json()
          
          if (result.success) {
            return {
              data: result.data,
              success: true,
              total: result.pagination?.total || 0
            }
          }
          
          return { data: [], success: false, total: 0 }
        }}
        rowKey="id"
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
        }}
        dateFormatter="string"
        headerTitle="کوپن‌های تخفیف"
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingCoupon(null)
              form.resetFields()
              setModalVisible(true)
            }}
          >
            کوپن جدید
          </Button>,
        ]}
      />

      <Modal
        title={editingCoupon ? 'ویرایش کوپن' : 'کوپن جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          setEditingCoupon(null)
          form.resetFields()
        }}
        footer={null}
        width={700}
      >
        <ProForm
          form={form}
          onFinish={handleSave}
          layout="vertical"
        >
          <ProFormText
            name="code"
            label="کد کوپن"
            placeholder="کد کوپن را وارد کنید"
            rules={[{ required: true, message: 'کد کوپن الزامی است' }]}
            addonAfter={
              <Button size="small" onClick={generateRandomCode}>
                تولید خودکار
              </Button>
            }
          />
          
          <ProFormText
            name="name"
            label="نام کوپن"
            placeholder="نام کوپن را وارد کنید"
            rules={[{ required: true, message: 'نام کوپن الزامی است' }]}
          />
          
          <ProFormTextArea
            name="description"
            label="توضیحات"
            placeholder="توضیحات کوپن (اختیاری)"
          />

          <ProFormSelect
            name="type"
            label="نوع تخفیف"
            options={[
              { label: 'درصدی', value: 'PERCENTAGE' },
              { label: 'مبلغ ثابت', value: 'FIXED_AMOUNT' },
              { label: 'ارسال رایگان', value: 'FREE_SHIPPING' }
            ]}
            rules={[{ required: true, message: 'نوع تخفیف الزامی است' }]}
          />

          <ProFormDigit
            name="value"
            label="مقدار تخفیف"
            placeholder="مقدار تخفیف (درصد یا مبلغ)"
            rules={[{ required: true, message: 'مقدار تخفیف الزامی است' }]}
            min={0}
            fieldProps={{ precision: 0 }}
          />

          <ProFormDigit
            name="minOrder"
            label="حداقل مبلغ سفارش (تومان)"
            placeholder="حداقل مبلغ سفارش (اختیاری)"
            min={0}
            fieldProps={{ precision: 0 }}
          />

          <ProFormDigit
            name="maxDiscount"
            label="حداکثر تخفیف (تومان)"
            placeholder="حداکثر تخفیف برای کوپن درصدی (اختیاری)"
            min={0}
            fieldProps={{ precision: 0 }}
          />

          <ProFormDigit
            name="usageLimit"
            label="محدودیت استفاده کل"
            placeholder="تعداد کل استفاده (اختیاری)"
            min={1}
            fieldProps={{ precision: 0 }}
          />

          <ProFormDigit
            name="userUsageLimit"
            label="محدودیت استفاده هر کاربر"
            placeholder="تعداد استفاده هر کاربر"
            rules={[{ required: true, message: 'محدودیت استفاده هر کاربر الزامی است' }]}
            min={1}
            fieldProps={{ precision: 0 }}
            initialValue={1}
          />

          <ProForm.Item name="validFrom" label="تاریخ شروع اعتبار">
            <FormCalendar language="fa" placeholder="انتخاب کنید (اختیاری)" />
          </ProForm.Item>

          <ProForm.Item name="validTo" label="تاریخ پایان اعتبار">
            <FormCalendar language="fa" placeholder="انتخاب کنید (اختیاری)" />
          </ProForm.Item>

          <ProFormSwitch
            name="active"
            label="فعال"
            initialValue={true}
          />
        </ProForm>
      </Modal>
    </div>
  )
}

export default MarketingCoupons
