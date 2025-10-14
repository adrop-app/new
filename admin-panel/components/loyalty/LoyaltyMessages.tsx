import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Select, 
  Switch,
  DatePicker,
  message,
  Popconfirm,
  Tag,
  Space,
  Progress,
  Tooltip,
  Tabs,
  Radio
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  SendOutlined,
  MessageOutlined,
  ScheduleOutlined 
} from '@ant-design/icons';
import ACalendar from '@/components/common/A-Calendar/A-Calendar';

const { Option } = Select;
const { TextArea } = Input;

interface Message {
  id: string;
  title: string;
  content: string;
  type: string;
  targetType: string;
  targetTiers: string;
  targetMembers: string;
  scheduledAt?: string;
  status: string;
  isAutomatic: boolean;
  totalRecipients: number;
  successCount: number;
  failedCount: number;
  createdAt: string;
}

const LoyaltyMessages: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/messages');
      const result = await response.json();
      
      if (result.success) {
        setMessages(result.data);
      } else {
        message.error('خطا در دریافت پیام‌ها');
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const url = editingMessage 
        ? `/api/loyalty/messages/${editingMessage.id}` 
        : '/api/loyalty/messages';
      
      const method = editingMessage ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(editingMessage ? 'پیام با موفقیت ویرایش شد' : 'پیام جدید با موفقیت ثبت شد');
        setModalVisible(false);
        setEditingMessage(null);
        form.resetFields();
        fetchMessages();
      } else {
        message.error(result.error || 'خطا در ذخیره پیام');
      }
    } catch (error) {
      console.error('Error saving message:', error);
      message.error('خطا در ذخیره اطلاعات');
    }
  };

  const handleEdit = (msg: Message) => {
    setEditingMessage(msg);
    form.setFieldsValue({
      ...msg,
      targetTiers: msg.targetTiers ? JSON.parse(msg.targetTiers) : [],
      targetMembers: msg.targetMembers ? JSON.parse(msg.targetMembers) : []
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/loyalty/messages/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('پیام با موفقیت حذف شد');
        fetchMessages();
      } else {
        message.error('خطا در حذف پیام');
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      message.error('خطا در حذف پیام');
    }
  };

  const handleSend = async (id: string) => {
    try {
      const response = await fetch(`/api/loyalty/messages/${id}/send`, {
        method: 'POST',
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('پیام با موفقیت ارسال شد');
        fetchMessages();
      } else {
        message.error('خطا در ارسال پیام');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      message.error('خطا در ارسال پیام');
    }
  };

  const messageTypes = [
    { value: 'SMS', label: 'پیامک', description: 'ارسال پیامک به شماره موبایل' },
    { value: 'EMAIL', label: 'ایمیل', description: 'ارسال ایمیل' },
    { value: 'PUSH', label: 'پوش نوتیفیکیشن', description: 'اعلان در اپلیکیشن' },
    { value: 'IN_APP', label: 'پیام داخل اپ', description: 'پیام در پنل کاربری' }
  ];

  const targetTypes = [
    { value: 'ALL', label: 'همه اعضا' },
    { value: 'TIER_BASED', label: 'بر اساس سطح' },
    { value: 'CUSTOM', label: 'اعضای انتخابی' },
    { value: 'NEW_MEMBERS', label: 'اعضای جدید' },
    { value: 'VIP_MEMBERS', label: 'اعضای VIP' },
    { value: 'INACTIVE_MEMBERS', label: 'اعضای غیرفعال' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'default';
      case 'SCHEDULED': return 'blue';
      case 'SENT': return 'green';
      case 'FAILED': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'پیش‌نویس';
      case 'SCHEDULED': return 'زمان‌بندی شده';
      case 'SENT': return 'ارسال شده';
      case 'FAILED': return 'ناموفق';
      default: return status;
    }
  };

  const filteredMessages = messages.filter(msg => {
    if (activeTab === 'all') return true;
    if (activeTab === 'draft') return msg.status === 'DRAFT';
    if (activeTab === 'sent') return msg.status === 'SENT';
    if (activeTab === 'scheduled') return msg.status === 'SCHEDULED';
    return true;
  });

  const columns = [
    {
      title: 'پیام',
      key: 'message',
      render: (_: any, record: Message) => (
        <div>
          <div className="font-medium">{record.title}</div>
          <div className="text-sm text-gray-500 truncate max-w-xs">
            {record.content.substring(0, 50)}...
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {new Date(record.createdAt).toLocaleDateString('fa-IR')}
          </div>
        </div>
      ),
    },
    {
      title: 'نوع',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const messageType = messageTypes.find(t => t.value === type);
        return (
          <Tag color="blue">
            {messageType?.label || type}
          </Tag>
        );
      },
    },
    {
      title: 'مخاطبان',
      dataIndex: 'targetType',
      key: 'targetType',
      render: (targetType: string) => {
        const target = targetTypes.find(t => t.value === targetType);
        return (
          <Tag color="purple">
            {target?.label || targetType}
          </Tag>
        );
      },
    },
    {
      title: 'آمار ارسال',
      key: 'stats',
      render: (_: any, record: Message) => (
        <div className="text-center">
          {record.status === 'SENT' ? (
            <div>
              <div className="text-green-600 font-medium">
                {record.successCount} / {record.totalRecipients}
              </div>
              <div className="text-xs text-gray-500">
                {record.failedCount > 0 && `${record.failedCount} ناموفق`}
              </div>
              <Progress 
                percent={record.totalRecipients > 0 ? (record.successCount / record.totalRecipients) * 100 : 0} 
                size="small" 
                showInfo={false}
              />
            </div>
          ) : (
            <Tag color="default">آماده ارسال</Tag>
          )}
        </div>
      ),
    },
    {
      title: 'زمان‌بندی',
      dataIndex: 'scheduledAt',
      key: 'scheduledAt',
      render: (scheduledAt: string, record: Message) => (
        <div className="text-center">
          {scheduledAt ? (
            <div>
              <div className="text-blue-600">
                {new Date(scheduledAt).toLocaleDateString('fa-IR')}
              </div>
              <div className="text-xs text-gray-500">
                {new Date(scheduledAt).toLocaleTimeString('fa-IR')}
              </div>
            </div>
          ) : (
            <Tag color="default">فوری</Tag>
          )}
        </div>
      ),
    },
    {
      title: 'وضعیت',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_: any, record: Message) => (
        <Space>
          {record.status === 'DRAFT' && (
            <Tooltip title="ارسال">
              <Button
                type="primary"
                size="small"
                icon={<SendOutlined />}
                onClick={() => handleSend(record.id)}
              />
            </Tooltip>
          )}
          <Tooltip title="ویرایش">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="آیا از حذف این پیام اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="بله"
            cancelText="خیر"
          >
            <Tooltip title="حذف">
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">پیام‌رسانی و ارتباط با اعضا</h2>
            <p className="text-gray-600">
              ارسال پیام به اعضای باشگاه و مدیریت ارتباطات
            </p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingMessage(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            پیام جدید
          </Button>
        </div>

        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab} 
          className="mb-4"
          items={[
            { key: 'all', label: 'همه پیام‌ها' },
            { key: 'draft', label: 'پیش‌نویس‌ها' },
            { key: 'sent', label: 'ارسال شده' },
            { key: 'scheduled', label: 'زمان‌بندی شده' }
          ]}
        />

        <Table
          columns={columns}
          dataSource={filteredMessages}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} پیام`,
          }}
        />
      </Card>

      <Modal
        title={editingMessage ? 'ویرایش پیام' : 'پیام جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingMessage(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ 
            type: 'SMS',
            targetType: 'ALL',
            isAutomatic: false
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="title"
              label="عنوان پیام"
              rules={[{ required: true, message: 'عنوان پیام الزامی است' }]}
            >
              <Input placeholder="مثل: پیام تبریک تولد" />
            </Form.Item>

            <Form.Item
              name="type"
              label="نوع پیام"
              rules={[{ required: true, message: 'نوع پیام الزامی است' }]}
            >
              <Select placeholder="انتخاب کنید">
                {messageTypes.map(type => (
                  <Option key={type.value} value={type.value}>
                    <div>
                      <div>{type.label}</div>
                      <div className="text-xs text-gray-500">{type.description}</div>
                    </div>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="content"
            label="متن پیام"
            rules={[{ required: true, message: 'متن پیام الزامی است' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="متن پیام خود را وارد کنید..."
              maxLength={500}
              showCount
            />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="targetType"
              label="مخاطبان هدف"
            >
              <Select placeholder="انتخاب کنید">
                {targetTypes.map(target => (
                  <Option key={target.value} value={target.value}>
                    {target.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="scheduledAt"
              label="زمان ارسال"
              tooltip="برای ارسال فوری خالی بگذارید"
            >
              <ACalendar placeholder="زمان ارسال (اختیاری)" language="fa" />
            </Form.Item>
          </div>

          <Form.Item
            name="isAutomatic"
            label="پیام خودکار"
            valuePropName="checked"
            tooltip="پیام‌های خودکار بر اساس رویدادهای خاص ارسال می‌شوند"
          >
            <Switch checkedChildren="خودکار" unCheckedChildren="دستی" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setModalVisible(false)}>
              لغو
            </Button>
            <Button onClick={() => form.submit()}>
              ذخیره پیش‌نویس
            </Button>
            <Button type="primary" onClick={() => {
              form.validateFields().then(values => {
                handleSubmit({ ...values, status: 'SENT' });
              });
            }}>
              ارسال فوری
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default LoyaltyMessages;
