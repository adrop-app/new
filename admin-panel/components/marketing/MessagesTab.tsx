import React, { useState, useEffect } from 'react';
import FormCalendar from '@/components/common/A-Calendar/FormCalendar';
import { 
  Card, 
  Table, 
  Button, 
  Space, 
  Tag, 
  Modal, 
  Form, 
  Input, 
  Select, 
  Popconfirm,
  Row,
  Col,
  Statistic,
  Progress,
  Badge,
  Timeline,
  App
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SendOutlined, 
  MessageOutlined,
  MailOutlined,
  PhoneOutlined,
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { TextArea } = Input;

interface Message {
  id: string;
  title: string;
  content: string;
  channel: 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP';
  // targets is UI-only; persisted in DB as segmentTargets (JSON string)
  targets?: string;
  segmentTargets?: string; // JSON string from DB
  status: 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'SENT' | 'FAILED';
  scheduledAt?: string;
  sentAt?: string;
  totalRecipients?: number; // Prisma model field
  delivered?: number;
  opened?: number;
  clicked?: number;
  bounced?: number;
  createdAt: string;
  updatedAt: string;
}

export default function MessagesTab() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async (q?: string) => {
    try {
      setLoading(true);
      const query = q && q.trim().length > 0 ? `?search=${encodeURIComponent(q.trim())}` : '';
      const response = await fetch(`/api/marketing/messages${query}`);
      const data = await response.json();
      setMessages(data || []);
    } catch (error) {
      message.error('خطا در دریافت پیام‌ها');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      // Map UI 'targets' to backend 'segmentTargets' (as JSON array string)
      const payload = {
        ...values,
        segmentTargets: values.targets ? JSON.stringify([values.targets]) : JSON.stringify([]),
      };
      delete (payload as any).targets;

      const method = editingMessage ? 'PUT' : 'POST';
      const url = editingMessage 
        ? `/api/marketing/messages/${editingMessage.id}`
        : '/api/marketing/messages';
      
  const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) throw new Error('خطا در ذخیره پیام');
      
      await fetchMessages();
      setModalVisible(false);
      setEditingMessage(null);
      form.resetFields();
      message.success(editingMessage ? 'پیام ویرایش شد' : 'پیام ایجاد شد');
    } catch (error) {
      message.error('خطا در ذخیره پیام');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/messages/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('خطا در حذف پیام');
      
      await fetchMessages();
      message.success('پیام حذف شد');
    } catch (error) {
      message.error('خطا در حذف پیام');
    }
  };

  const handleSend = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/messages/${id}/send`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error('خطا در ارسال پیام');
      
      await fetchMessages();
      message.success('پیام برای ارسال برنامه‌ریزی شد');
    } catch (error) {
      message.error('خطا در ارسال پیام');
    }
  };

  const handleCancelSchedule = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/messages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'DRAFT', scheduledAt: null })
      });
      if (!response.ok) throw new Error('خطا در لغو زمان‌بندی');
      await fetchMessages(search);
      message.success('زمان‌بندی لغو شد');
    } catch (error) {
      message.error('خطا در لغو زمان‌بندی');
    }
  };

  const openModal = (messageItem?: Message) => {
    setEditingMessage(messageItem || null);
    if (messageItem) {
      // Derive UI targets from segmentTargets JSON if present
      let targets: string | undefined = undefined;
      try {
        if (messageItem.segmentTargets) {
          const parsed = JSON.parse(messageItem.segmentTargets);
          if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'string') {
            targets = parsed[0];
          }
        }
      } catch {}

      form.setFieldsValue({
        ...messageItem,
        targets,
        scheduledAt: messageItem.scheduledAt || ''
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const getChannelIcon = (channel: string) => {
    const icons = {
      'SMS': <PhoneOutlined />,
      'EMAIL': <MailOutlined />,
      'PUSH': <BellOutlined />,
      'IN_APP': <MessageOutlined />
    };
    return icons[channel as keyof typeof icons] || <MessageOutlined />;
  };

  const getChannelText = (channel: string): string => {
    const texts = {
      'SMS': 'پیامک',
      'EMAIL': 'ایمیل',
      'PUSH': 'اعلان',
      'IN_APP': 'درون‌برنامه'
    };
    return texts[channel as keyof typeof texts] || channel;
  };

  const getStatusColor = (status: string): string => {
    const colors = {
      'DRAFT': 'default',
      'SCHEDULED': 'blue',
      'SENDING': 'processing',
      'SENT': 'success',
      'FAILED': 'error'
    };
    return colors[status as keyof typeof colors] || 'default';
  };

  const getStatusText = (status: string): string => {
    const texts = {
      'DRAFT': 'پیش‌نویس',
      'SCHEDULED': 'برنامه‌ریزی شده',
      'SENDING': 'در حال ارسال',
      'SENT': 'ارسال شده',
      'FAILED': 'ناموفق'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const columns = [
    {
      title: 'عنوان',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Message) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.content.length > 50 ? `${record.content.substring(0, 50)}...` : record.content}
          </div>
        </div>
      )
    },
    {
      title: 'کانال',
      dataIndex: 'channel',
      key: 'channel',
      render: (channel: string) => (
        <Space>
          {getChannelIcon(channel)}
          <span>{getChannelText(channel)}</span>
        </Space>
      )
    },
  {
      title: 'وضعیت',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge 
          status={getStatusColor(status) as any}
          text={getStatusText(status)}
        />
      )
    },
  {
      title: 'آمار ارسال',
      key: 'stats',
  render: (_, record: Message) => {
        if (record.status === 'DRAFT') {
          return <span style={{ color: '#999' }}>-</span>;
        }

    const totalRecipients = typeof record.totalRecipients === 'number' && !isNaN(record.totalRecipients) ? record.totalRecipients : 0;
    const delivered = typeof record.delivered === 'number' && !isNaN(record.delivered) ? record.delivered : 0;
    const opened = typeof record.opened === 'number' && !isNaN(record.opened) ? record.opened : 0;
    const deliveryRate = totalRecipients > 0 ? (delivered / totalRecipients) * 100 : 0;
        const openRate = delivered > 0 ? (opened / delivered) * 100 : 0;

        return (
          <div style={{ minWidth: 150 }}>
            <div style={{ fontSize: '12px', marginBottom: 4 }}>
      ارسال: {totalRecipients.toLocaleString()}
            </div>
            <div style={{ fontSize: '12px', marginBottom: 4 }}>
              <span>تحویل: {deliveryRate.toFixed(1)}%</span>
              <Progress 
                percent={deliveryRate} 
                size="small" 
                showInfo={false}
                strokeColor="#52c41a"
              />
            </div>
            <div style={{ fontSize: '12px' }}>
              <span>بازخوانی: {openRate.toFixed(1)}%</span>
              <Progress 
                percent={openRate} 
                size="small" 
                showInfo={false}
                strokeColor="#1890ff"
              />
            </div>
          </div>
        );
      }
    },
    {
      title: 'زمان‌بندی',
      key: 'timing',
      render: (_, record: Message) => (
        <div style={{ fontSize: '12px' }}>
          {record.scheduledAt && (
            <div>
              <ClockCircleOutlined style={{ marginLeft: 4 }} />
              {new Date(record.scheduledAt).toLocaleDateString('fa-IR')}
            </div>
          )}
          {record.sentAt && (
            <div>
              <CheckCircleOutlined style={{ marginLeft: 4, color: '#52c41a' }} />
              {new Date(record.sentAt).toLocaleDateString('fa-IR')}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_, record: Message) => (
        <Space>
          <Button 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          >
            ویرایش
          </Button>
          {record.status === 'DRAFT' && (
            <Popconfirm
              title="ارسال پیام"
              description="آیا می‌خواهید این پیام را ارسال کنید؟"
              onConfirm={() => handleSend(record.id)}
              okText="ارسال"
              cancelText="انصراف"
            >
              <Button 
                size="small" 
                type="primary"
                icon={<SendOutlined />}
              >
                ارسال
              </Button>
            </Popconfirm>
          )}
          {record.status === 'SCHEDULED' && (
            <Popconfirm
              title="لغو زمان‌بندی"
              description="آیا از لغو زمان‌بندی این پیام اطمینان دارید؟"
              onConfirm={() => handleCancelSchedule(record.id)}
              okText="بله"
              cancelText="خیر"
            >
              <Button size="small" danger>
                لغو زمان‌بندی
              </Button>
            </Popconfirm>
          )}
          <Popconfirm
            title="حذف پیام"
            description="آیا از حذف این پیام اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="حذف"
            cancelText="انصراف"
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
  ];

  // آمار کلی
  const totalMessages = messages.length;
  const sentMessages = messages.filter(m => m.status === 'SENT').length;
  const totalRecipientsAgg = messages.reduce((sum, m) => sum + (typeof m.totalRecipients === 'number' ? m.totalRecipients : 0), 0);
  const totalDelivered = messages.reduce((sum, m) => sum + (typeof m.delivered === 'number' ? m.delivered : 0), 0);
  const deliveryRate = totalRecipientsAgg > 0 ? (totalDelivered / totalRecipientsAgg) * 100 : 0;

  return (
    <div>
  {/* آمار کلی */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل پیام‌ها"
              value={totalMessages}
              prefix={<MessageOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="ارسال شده"
              value={sentMessages}
              prefix={<SendOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل ارسال"
              value={totalRecipientsAgg}
              prefix={<MessageOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="نرخ تحویل"
              value={deliveryRate.toFixed(1)}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: deliveryRate > 90 ? '#52c41a' : '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* هدر و فیلترها */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>مدیریت پیام‌رسانی</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Input.Search
            allowClear
            placeholder="جستجو عنوان/محتوا"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onSearch={(v) => fetchMessages(v)}
            style={{ width: 220 }}
          />
          <Select
            allowClear
            placeholder="فیلتر کانال"
            value={channelFilter}
            onChange={setChannelFilter}
            options={[
              { value: 'SMS', label: 'پیامک' },
              { value: 'EMAIL', label: 'ایمیل' },
              { value: 'PUSH', label: 'اعلان' },
              { value: 'IN_APP', label: 'درون‌برنامه' }
            ]}
            style={{ width: 160 }}
          />
          <Select
            allowClear
            placeholder="فیلتر وضعیت"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'DRAFT', label: 'پیش‌نویس' },
              { value: 'SCHEDULED', label: 'برنامه‌ریزی شده' },
              { value: 'SENDING', label: 'در حال ارسال' },
              { value: 'SENT', label: 'ارسال شده' },
              { value: 'FAILED', label: 'ناموفق' }
            ]}
            style={{ width: 180 }}
          />
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => openModal()}
          >
            پیام جدید
          </Button>
        </div>
      </div>

      {/* جدول */}
      <Card>
        <Table
          dataSource={messages.filter(m => {
            const chOk = channelFilter ? m.channel === channelFilter : true;
            const stOk = statusFilter ? m.status === statusFilter as any : true;
            return chOk && stOk;
          })}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} پیام`
          }}
        />
      </Card>

      {/* مودال ایجاد/ویرایش */}
      <Modal
        title={editingMessage ? 'ویرایش پیام' : 'پیام جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingMessage(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="title"
            label="عنوان پیام"
            rules={[{ required: true, message: 'عنوان پیام الزامی است' }]}
          >
            <Input placeholder="عنوان پیام" />
          </Form.Item>

          <Form.Item
            name="content"
            label="محتوای پیام"
            rules={[{ required: true, message: 'محتوا الزامی است' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="محتوای پیام"
              showCount
              maxLength={500}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="channel"
                label="کانال ارسال"
                rules={[{ required: true, message: 'کانال الزامی است' }]}
              >
                <Select 
                  placeholder="کانال ارسال"
                  options={[
                    { value: 'SMS', label: 'پیامک' },
                    { value: 'EMAIL', label: 'ایمیل' },
                    { value: 'PUSH', label: 'اعلان' },
                    { value: 'IN_APP', label: 'درون‌برنامه' }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="targets"
                label="مخاطبان هدف"
                rules={[{ required: true, message: 'مخاطبان الزامی است' }]}
              >
                <Select 
                  placeholder="انتخاب مخاطبان"
                  options={[
                    { value: 'all', label: 'همه کاربران' },
                    { value: 'active', label: 'کاربران فعال' },
                    { value: 'inactive', label: 'کاربران غیرفعال' },
                    { value: 'vip', label: 'کاربران VIP' },
                    { value: 'new', label: 'کاربران جدید' }
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="scheduledAt" label="زمان‌بندی ارسال (اختیاری)">
            <FormCalendar language="fa" placeholder="زمان ارسال" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" onClick={() => {
                // set status based on presence of scheduledAt field before submit
                const v = form.getFieldValue('scheduledAt');
                if (v) {
                  form.setFieldValue('status', 'SCHEDULED');
                } else {
                  form.setFieldValue('status', 'DRAFT');
                }
              }}>
                {editingMessage ? 'ویرایش' : 'ایجاد'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingMessage(null);
                form.resetFields();
              }}>
                انصراف
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
