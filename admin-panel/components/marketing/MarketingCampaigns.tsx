import React, { useState, useRef } from 'react'
import { ProTable, ProForm, ProFormText, ProFormTextArea, ProFormSelect } from '@ant-design/pro-components'
import { Button, Modal, Tag, Space, Popconfirm, App } from 'antd'
import FormCalendar from '@/components/common/A-Calendar/FormCalendar'
import { PlusOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined, PauseCircleOutlined } from '@ant-design/icons'
import type { ActionType, ProColumns } from '@ant-design/pro-components'

interface Campaign {
  id: string
  name: string
  description?: string
  channel: string
  content: string
  targets: string
  scheduledAt?: string
  startedAt?: string
  endedAt?: string
  budget?: number
  spentBudget: number
  status: string
  totalSent: number
  delivered: number
  opened: number
  clicked: number
  converted: number
  isTestData: boolean
  createdBy?: string
  createdAt: string
  updatedAt: string
}

const MarketingCampaigns: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const actionRef = useRef<ActionType>()
  const [form] = ProForm.useForm()
  const { message } = App.useApp()

  const handleSave = async (values: any) => {
    try {
      const url = editingCampaign ? `/api/marketing/campaigns` : '/api/marketing/campaigns'
      const method = editingCampaign ? 'PUT' : 'POST'
      
      const body = editingCampaign 
        ? { id: editingCampaign.id, ...values }
        : values

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const result = await response.json()

      if (result.success) {
        message.success(result.message)
        setModalVisible(false)
        setEditingCampaign(null)
        form.resetFields()
        actionRef.current?.reload()
      } else {
        message.error(result.error)
      }
    } catch (error) {
      message.error('خطا در ذخیره کمپین')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/campaigns?id=${id}`, {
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
      message.error('خطا در حذف کمپین')
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const response = await fetch('/api/marketing/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      })

      const result = await response.json()

      if (result.success) {
        message.success(`وضعیت کمپین به ${newStatus} تغییر یافت`)
        actionRef.current?.reload()
      } else {
        message.error(result.error)
      }
    } catch (error) {
      message.error('خطا در تغییر وضعیت')
    }
  }

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      'DRAFT': 'default',
      'SCHEDULED': 'blue',
      'ACTIVE': 'green',
      'PAUSED': 'orange',
      'COMPLETED': 'purple',
      'CANCELLED': 'red'
    }
    return colors[status] || 'default'
  }

  const getStatusText = (status: string): string => {
    const texts: Record<string, string> = {
      'DRAFT': 'پیش‌نویس',
      'SCHEDULED': 'برنامه‌ریزی شده',
      'ACTIVE': 'فعال',
      'PAUSED': 'متوقف',
      'COMPLETED': 'تکمیل شده',
      'CANCELLED': 'لغو شده'
    }
    return texts[status] || status
  }

  const getChannelText = (channel: string): string => {
    const texts: Record<string, string> = {
      'SMS': 'پیامک',
      'EMAIL': 'ایمیل',
      'PUSH': 'پوش',
      'BANNER': 'بنر',
      'SOCIAL': 'شبکه اجتماعی'
    }
    return texts[channel] || channel
  }

  const columns: ProColumns<Campaign>[] = [
    {
      title: 'نام کمپین',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div>
          <div className="font-medium">{text}</div>
          {record.description && (
            <div className="text-gray-500 text-sm">{record.description}</div>
          )}
        </div>
      )
    },
    {
      title: 'کانال',
      dataIndex: 'channel',
      key: 'channel',
      render: (channel: string) => (
        <Tag color="blue">{getChannelText(channel)}</Tag>
      )
    },
    {
      title: 'وضعیت',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      )
    },
    {
      title: 'بودجه',
      dataIndex: 'budget',
      key: 'budget',
      render: (budget, record) => (
        <div>
          <div>کل: {budget ? `${budget.toLocaleString()} ﷼` : '-'}</div>
          <div className="text-gray-500">
            مصرف: {record.spentBudget.toLocaleString()} ﷼
          </div>
        </div>
      )
    },
    {
      title: 'آمار',
      key: 'stats',
      render: (_, record) => (
        <div className="text-sm">
          <div>ارسال: {record.totalSent.toLocaleString()}</div>
          <div>تحویل: {record.delivered.toLocaleString()}</div>
          <div>باز شده: {record.opened.toLocaleString()}</div>
          <div>کلیک: {record.clicked.toLocaleString()}</div>
        </div>
      )
    },
    {
      title: 'تاریخ ایجاد',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('fa-IR')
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
              setEditingCampaign(record)
              form.setFieldsValue({
                name: record.name,
                description: record.description,
                channel: record.channel,
                content: record.content,
                budget: record.budget,
                scheduledAt: record.scheduledAt || ''
              })
              setModalVisible(true)
            }}
          >
            ویرایش
          </Button>
          
          {record.status === 'ACTIVE' ? (
            <Button
              size="small"
              icon={<PauseCircleOutlined />}
              onClick={() => handleStatusChange(record.id, 'PAUSED')}
            >
              توقف
            </Button>
          ) : record.status === 'PAUSED' ? (
            <Button
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStatusChange(record.id, 'ACTIVE')}
            >
              شروع
            </Button>
          ) : null}

          <Popconfirm
            title="آیا از حذف این کمپین اطمینان دارید؟"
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
      <ProTable<Campaign>
        columns={columns}
        actionRef={actionRef}
        request={async (params) => {
          const response = await fetch(`/api/marketing/campaigns?page=${params.current}&limit=${params.pageSize}`)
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
        headerTitle="کمپین‌های تبلیغاتی"
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingCampaign(null)
              form.resetFields()
              setModalVisible(true)
            }}
          >
            کمپین جدید
          </Button>,
        ]}
      />

      <Modal
        title={editingCampaign ? 'ویرایش کمپین' : 'کمپین جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          setEditingCampaign(null)
          form.resetFields()
        }}
        footer={null}
        width={600}
      >
        <ProForm
          form={form}
          onFinish={handleSave}
          layout="vertical"
        >
          <ProFormText
            name="name"
            label="نام کمپین"
            placeholder="نام کمپین را وارد کنید"
            rules={[{ required: true, message: 'نام کمپین الزامی است' }]}
          />
          
          <ProFormTextArea
            name="description"
            label="توضیحات"
            placeholder="توضیحات کمپین (اختیاری)"
          />

          <ProFormSelect
            name="channel"
            label="کانال ارسال"
            options={[
              { label: 'پیامک', value: 'SMS' },
              { label: 'ایمیل', value: 'EMAIL' },
              { label: 'پوش نوتیفیکیشن', value: 'PUSH' },
              { label: 'بنر', value: 'BANNER' },
              { label: 'شبکه اجتماعی', value: 'SOCIAL' }
            ]}
            rules={[{ required: true, message: 'کانال ارسال الزامی است' }]}
          />

          <ProFormTextArea
            name="content"
            label="محتوای پیام"
            placeholder="محتوای کمپین را وارد کنید"
            rules={[{ required: true, message: 'محتوای پیام الزامی است' }]}
          />

          <ProFormText
            name="budget"
            label="بودجه (تومان)"
            placeholder="0"
            fieldProps={{
              type: 'number'
            }}
          />

          <ProForm.Item name="scheduledAt" label="زمان برنامه‌ریزی">
            <FormCalendar language="fa" placeholder="انتخاب کنید (اختیاری)" />
          </ProForm.Item>
        </ProForm>
      </Modal>
    </div>
  )
}

export default MarketingCampaigns
