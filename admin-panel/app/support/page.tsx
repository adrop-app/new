"use client"

import { useEffect, useState } from 'react'
import { Alert, App, Badge, Button, Card, Drawer, Empty, Form, Input, List, Modal, Select, Space, Spin, Tag, Typography } from 'antd'
import { MessageOutlined, PlusOutlined, SendOutlined, UserOutlined, ExclamationCircleOutlined } from '@ant-design/icons'

type Ticket = {
  id: string
  tenantId: string
  subject: string
  description?: string
  status: 'OPEN' | 'PENDING' | 'ANSWERED' | 'CLOSED'
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
  createdAt: string
  lastActivityAt: string
}

type TicketMessage = {
  id: string
  ticketId: string
  senderType: 'ADMIN' | 'SUPERADMIN'
  body: string
  createdAt: string
}

const PRIORITY_COLORS: Record<Ticket['priority'], string> = {
  LOW: 'default',
  NORMAL: 'processing', 
  HIGH: 'warning',
  URGENT: 'error',
}

const STATUS_COLORS: Record<Ticket['status'], 'error' | 'processing' | 'success' | 'default'> = {
  OPEN: 'error',
  PENDING: 'processing',
  ANSWERED: 'success', 
  CLOSED: 'default',
}

function SupportPageContent() {
  const { message } = App.useApp()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [currentTicket, setCurrentTicket] = useState<Ticket | null>(null)
  const [messages, setMessages] = useState<TicketMessage[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [creating, setCreating] = useState(false)
  const [reply, setReply] = useState('')
  const [statusFilter, setStatusFilter] = useState<Ticket['status'] | 'ALL'>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<Ticket['priority'] | 'ALL'>('ALL')
  const [form] = Form.useForm()

  const loadTickets = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ 
        channel: 'PLATFORM',
        tenantId: 'self'
      })
      if (statusFilter !== 'ALL') params.set('status', statusFilter)
      if (priorityFilter !== 'ALL') params.set('priority', priorityFilter)
      
      const res = await fetch(`/api/tickets?${params.toString()}`)
      const data = await res.json()
      if (data.success) {
        setTickets(data.data)
      } else {
        message.error('خطا در دریافت تیکت‌ها')
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور')
    } finally {
      setLoading(false)
    }
  }

  const loadMessages = async (ticketId: string) => {
    setLoadingMessages(true)
    try {
      const res = await fetch(`/api/tickets/${ticketId}/messages`)
      const data = await res.json()
      if (data.success) {
        setMessages(data.data)
      }
    } catch (error) {
      message.error('خطا در دریافت پیام‌ها')
    } finally {
      setLoadingMessages(false)
    }
  }

  const openTicketDetail = async (ticket: Ticket) => {
    setCurrentTicket(ticket)
    setDetailOpen(true)
    await loadMessages(ticket.id)
  }

  const createTicket = async (values: any) => {
    setCreating(true)
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: 'self',
          channel: 'PLATFORM',
          subject: values.subject,
          description: values.description,
          priority: values.priority
        })
      })
      const data = await res.json()
      if (data.success) {
        message.success('تیکت با موفقیت ایجاد شد')
        setCreateOpen(false)
        form.resetFields()
        await loadTickets()
      } else {
        message.error('خطا در ایجاد تیکت')
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور')
    } finally {
      setCreating(false)
    }
  }

  const sendMessage = async () => {
    if (!currentTicket || !reply.trim()) return
    setSending(true)
    try {
      const res = await fetch(`/api/tickets/${currentTicket.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderType: 'ADMIN',
          body: reply
        })
      })
      const data = await res.json()
      if (data.success) {
        setReply('')
        await loadMessages(currentTicket.id)
        await loadTickets() // رفرش لیست برای به‌روزرسانی آخرین فعالیت
      } else {
        message.error('خطا در ارسال پیام')
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور')
    } finally {
      setSending(false)
    }
  }

  const updateTicketStatus = async (ticketId: string, status: Ticket['status']) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      const data = await res.json()
      if (data.success) {
        if (currentTicket && currentTicket.id === ticketId) {
          setCurrentTicket({ ...currentTicket, status })
        }
        await loadTickets()
        message.success('وضعیت تیکت به‌روزرسانی شد')
      }
    } catch (error) {
      message.error('خطا در به‌روزرسانی وضعیت')
    }
  }

  useEffect(() => {
    loadTickets()
  }, [statusFilter, priorityFilter])

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          <ExclamationCircleOutlined style={{ marginLeft: 8, color: '#1890ff' }} />
          پشتیبانی - گزارش مشکلات پنل
        </Typography.Title>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={() => setCreateOpen(true)}
          size="large"
        >
          تیکت جدید
        </Button>
      </div>

      <Alert 
        type="info" 
        showIcon 
        message="این بخش برای گزارش مشکلات و ایرادات پنل ادمین به تیم سوپرادمین استفاده می‌شود" 
        style={{ marginBottom: 16 }} 
      />

      <Card>
        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
          <Space>
            <Select 
              value={statusFilter} 
              onChange={setStatusFilter}
              style={{ width: 140 }}
              placeholder="وضعیت"
            >
              <Select.Option value="ALL">همه وضعیت‌ها</Select.Option>
              <Select.Option value="OPEN">باز</Select.Option>
              <Select.Option value="PENDING">در انتظار</Select.Option>
              <Select.Option value="ANSWERED">پاسخ داده شد</Select.Option>
              <Select.Option value="CLOSED">بسته</Select.Option>
            </Select>
            
            <Select 
              value={priorityFilter} 
              onChange={setPriorityFilter}
              style={{ width: 140 }}
              placeholder="اولویت"
            >
              <Select.Option value="ALL">همه اولویت‌ها</Select.Option>
              <Select.Option value="LOW">کم</Select.Option>
              <Select.Option value="NORMAL">متوسط</Select.Option>
              <Select.Option value="HIGH">بالا</Select.Option>
              <Select.Option value="URGENT">فوری</Select.Option>
            </Select>
          </Space>

          <Typography.Text type="secondary">
            مجموع: {tickets.length} تیکت
          </Typography.Text>
        </Space>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : (
          <List
            dataSource={tickets}
            locale={{ emptyText: <Empty description="هیچ تیکتی یافت نشد" /> }}
            renderItem={ticket => (
              <List.Item 
                actions={[
                  <Button 
                    key="view" 
                    icon={<MessageOutlined />} 
                    onClick={() => openTicketDetail(ticket)}
                  >
                    مشاهده
                  </Button>
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <span>{ticket.subject}</span>
                      <Tag color={PRIORITY_COLORS[ticket.priority]}>{ticket.priority}</Tag>
                      <Badge 
                        status={STATUS_COLORS[ticket.status]} 
                        text={ticket.status} 
                      />
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size={4}>
                      {ticket.description && (
                        <Typography.Text type="secondary">{ticket.description}</Typography.Text>
                      )}
                      <Typography.Text type="secondary">
                        ایجاد: {new Date(ticket.createdAt).toLocaleString('fa-IR')} | 
                        آخرین فعالیت: {new Date(ticket.lastActivityAt).toLocaleString('fa-IR')}
                      </Typography.Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* Modal ایجاد تیکت */}
      <Modal
        title="ایجاد تیکت جدید"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={creating}
        okText="ایجاد تیکت"
        cancelText="انصراف"
        width={600}
      >
        <Form 
          form={form} 
          layout="vertical" 
          onFinish={createTicket}
          initialValues={{ priority: 'NORMAL' }}
        >
          <Form.Item 
            name="subject" 
            label="عنوان مشکل"
            rules={[{ required: true, message: 'لطفا عنوان مشکل را وارد کنید' }]}
          >
            <Input placeholder="مثال: خطا در بارگذاری صفحه محصولات" />
          </Form.Item>

          <Form.Item 
            name="description" 
            label="توضیحات تکمیلی"
            rules={[{ required: true, message: 'لطفا توضیحات مشکل را وارد کنید' }]}
          >
            <Input.TextArea 
              rows={4} 
              placeholder="توضیح دقیق مشکل، مراحل بازتولید خطا، پیام‌های خطا و سایر جزئیات مفید..."
            />
          </Form.Item>

          <Form.Item name="priority" label="اولویت">
            <Select>
              <Select.Option value="LOW">کم - مشکل جزئی</Select.Option>
              <Select.Option value="NORMAL">متوسط - مشکل معمولی</Select.Option>
              <Select.Option value="HIGH">بالا - مشکل مهم</Select.Option>
              <Select.Option value="URGENT">فوری - مشکل حساس</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Drawer جزئیات تیکت */}
      <Drawer
        title={currentTicket ? `تیکت: ${currentTicket.subject}` : 'جزئیات تیکت'}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        width={720}
      >
        {!currentTicket ? (
          <Empty />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {/* اطلاعات تیکت */}
            <Card size="small" title="اطلاعات تیکت">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space>
                  <Tag color={PRIORITY_COLORS[currentTicket.priority]}>
                    اولویت: {currentTicket.priority}
                  </Tag>
                  <Badge status={STATUS_COLORS[currentTicket.status]} text={`وضعیت: ${currentTicket.status}`} />
                </Space>
                
                {currentTicket.description && (
                  <div>
                    <Typography.Text strong>توضیحات:</Typography.Text>
                    <Typography.Paragraph style={{ marginTop: 8 }}>
                      {currentTicket.description}
                    </Typography.Paragraph>
                  </div>
                )}

                <Typography.Text type="secondary">
                  ایجاد: {new Date(currentTicket.createdAt).toLocaleString('fa-IR')}
                </Typography.Text>

                {/* تغییر وضعیت */}
                <Space>
                  <Typography.Text strong>تغییر وضعیت:</Typography.Text>
                  <Select 
                    value={currentTicket.status}
                    onChange={(status) => updateTicketStatus(currentTicket.id, status)}
                    style={{ width: 150 }}
                  >
                    <Select.Option value="OPEN">باز</Select.Option>
                    <Select.Option value="PENDING">در انتظار</Select.Option>
                    <Select.Option value="ANSWERED">پاسخ داده شد</Select.Option>
                    <Select.Option value="CLOSED">بسته</Select.Option>
                  </Select>
                </Space>
              </Space>
            </Card>

            {/* پیام‌ها */}
            <Card 
              title="گفتگو" 
              style={{ maxHeight: 500, overflow: 'auto' }}
            >
              {loadingMessages ? (
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <Spin />
                </div>
              ) : (
                <List
                  dataSource={messages}
                  locale={{ emptyText: <Empty description="هنوز پیامی ارسال نشده" /> }}
                  renderItem={msg => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<UserOutlined />}
                        title={
                          <Space>
                            <Tag color={msg.senderType === 'ADMIN' ? 'blue' : 'green'}>
                              {msg.senderType === 'ADMIN' ? 'ادمین' : 'سوپرادمین'}
                            </Tag>
                            <Typography.Text type="secondary">
                              {new Date(msg.createdAt).toLocaleString('fa-IR')}
                            </Typography.Text>
                          </Space>
                        }
                        description={
                          <div style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>
                            {msg.body}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>

            {/* ارسال پیام */}
            <Card title="ارسال پیام" size="small">
              <Space.Compact style={{ width: '100%' }}>
                <Input.TextArea
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="پیام خود را بنویسید..."
                  autoSize={{ minRows: 3, maxRows: 6 }}
                />
                <Button 
                  type="primary" 
                  icon={<SendOutlined />} 
                  loading={sending}
                  onClick={sendMessage}
                  disabled={!reply.trim()}
                >
                  ارسال
                </Button>
              </Space.Compact>
            </Card>
          </Space>
        )}
      </Drawer>
    </div>
  )
}

export default function SupportPage() {
  return (
    <App>
      <SupportPageContent />
    </App>
  )
}