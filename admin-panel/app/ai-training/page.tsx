'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Card, 
  Typography, 
  Button, 
  Tabs, 
  Row, 
  Col,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  InputNumber,
  message,
  Space,
  Tag,
  Popconfirm,
  Table,
  Divider,
  TreeSelect
} from 'antd';
import { 
  RobotOutlined,
  MessageOutlined,
  GlobalOutlined,
  BarChartOutlined,
  UserOutlined,
  BookOutlined,
  SettingOutlined,
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface AIKnowledgeItem {
  id: string;
  tenantId: string;
  type: string;
  title?: string;
  data: any;
  language: string;
  isActive: boolean;
  priority: number;
  version: string;
  createdAt: string;
  updatedAt: string;
}

interface AISettings {
  isEnabled: boolean;
  defaultLanguage: string;
  responseStyle: string;
  enableOrdering: boolean;
  enableReservation: boolean;
  useEmoji: boolean;
  supportedLanguages: string;
}

// ثوابت
const knowledgeTypes = [
  { value: 'menu', label: 'منو و غذاها' },
  { value: 'restaurant_info', label: 'اطلاعات رستوران' },
  { value: 'policies', label: 'قوانین و سیاست‌ها' },
  { value: 'faq', label: 'سوالات متداول' },
  { value: 'promotions', label: 'تخفیف‌ها و پروموشن‌ها' },
  { value: 'ordering', label: 'راهنمای سفارش' },
  { value: 'reservation', label: 'راهنمای رزرو' },
  { value: 'support', label: 'پشتیبانی' }
];

const languages = [
  { value: 'fa', label: 'فارسی' },
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'tr', label: 'Türkçe' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'it', label: 'Italiano' },
  { value: 'ru', label: 'Русский' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' }
];

const responseStyles = [
  { value: 'friendly', label: 'دوستانه' },
  { value: 'formal', label: 'رسمی' },
  { value: 'casual', label: 'راحت' },
  { value: 'professional', label: 'حرفه‌ای' }
];

export default function AITrainingPage() {
  const router = useRouter();
  
  // State ها
  const [loading, setLoading] = useState(false);
  const [knowledgeData, setKnowledgeData] = useState<AIKnowledgeItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<AIKnowledgeItem | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [aiSettings, setAiSettings] = useState<AISettings | null>(null);

  // Form ها
  const [form] = Form.useForm();
  const [settingsForm] = Form.useForm();

  // دریافت داده‌های بانک دانش
  const fetchKnowledge = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedType) params.append('type', selectedType);
      if (searchText) params.append('search', searchText);

      const response = await fetch(`/api/ai/knowledge?${params}`);
      const result = await response.json();
      
      if (result.success) {
        setKnowledgeData(result.data || []);
      } else {
        message.error(result.error || 'خطا در دریافت اطلاعات');
      }
    } catch (error) {
      message.error('خطا در اتصال به سرور');
      console.error('Error fetching knowledge:', error);
    } finally {
      setLoading(false);
    }
  };

  // دریافت تنظیمات AI
  const fetchAISettings = async () => {
    try {
      const response = await fetch('/api/ai/settings');
      const result = await response.json();
      
      if (result.success && result.data) {
        setAiSettings(result.data);
        settingsForm.setFieldsValue({
          ...result.data,
          supportedLanguages: JSON.parse(result.data.supportedLanguages || '["fa"]')
        });
      }
    } catch (error) {
      console.error('Error fetching AI settings:', error);
    }
  };

  useEffect(() => {
    fetchKnowledge();
    fetchAISettings();
  }, [selectedType]);

  // ذخیره یا ویرایش آیتم دانش
  const handleSave = async (values: any) => {
    try {
      const url = editingItem 
        ? `/api/ai/knowledge/${editingItem.id}`
        : '/api/ai/knowledge';
      
      const method = editingItem ? 'PUT' : 'POST';
      
      // تبدیل data به JSON اگر string باشد
      let processedData = values.data;
      if (typeof processedData === 'string') {
        try {
          processedData = JSON.parse(processedData);
        } catch {
          // اگر JSON نیست، به صورت object ساده ذخیره کن
          processedData = { content: processedData };
        }
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          data: processedData
        })
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(editingItem ? 'آیتم با موفقیت ویرایش شد' : 'آیتم با موفقیت اضافه شد');
        setModalVisible(false);
        setEditingItem(null);
        form.resetFields();
        fetchKnowledge();
      } else {
        message.error(result.error || 'خطا در ذخیره اطلاعات');
      }
    } catch (error) {
      message.error('خطا در اتصال به سرور');
      console.error('Error saving knowledge:', error);
    }
  };

  // حذف آیتم
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/ai/knowledge/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('آیتم با موفقیت حذف شد');
        fetchKnowledge();
      } else {
        message.error(result.error || 'خطا در حذف آیتم');
      }
    } catch (error) {
      message.error('خطا در اتصال به سرور');
      console.error('Error deleting knowledge:', error);
    }
  };

  // ذخیره تنظیمات AI
  const handleSaveSettings = async (values: any) => {
    try {
      const response = await fetch('/api/ai/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          supportedLanguages: JSON.stringify(values.supportedLanguages)
        })
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('تنظیمات با موفقیت ذخیره شد');
        setSettingsModalVisible(false);
        fetchAISettings();
      } else {
        message.error(result.error || 'خطا در ذخیره تنظیمات');
      }
    } catch (error) {
      message.error('خطا در اتصال به سرور');
      console.error('Error saving settings:', error);
    }
  };

  // ویرایش آیتم
  const handleEdit = (record: AIKnowledgeItem) => {
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      data: typeof record.data === 'string' ? record.data : JSON.stringify(record.data, null, 2)
    });
    setModalVisible(true);
  };

  // ستون‌های جدول
  const columns = [
    {
      title: 'نوع',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeConfig = knowledgeTypes.find(t => t.value === type);
        return <Tag color="blue">{typeConfig?.label || type}</Tag>;
      }
    },
    {
      title: 'عنوان',
      dataIndex: 'title',
      key: 'title',
      render: (title: string) => title || '-'
    },
    {
      title: 'زبان',
      dataIndex: 'language',
      key: 'language',
      render: (language: string) => {
        const langConfig = languages.find(l => l.value === language);
        return <Tag>{langConfig?.label || language}</Tag>;
      }
    },
    {
      title: 'اولویت',
      dataIndex: 'priority',
      key: 'priority',
      sorter: (a: AIKnowledgeItem, b: AIKnowledgeItem) => a.priority - b.priority,
    },
    {
      title: 'وضعیت',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'فعال' : 'غیرفعال'}
        </Tag>
      )
    },
    {
      title: 'نسخه',
      dataIndex: 'version',
      key: 'version'
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_: any, record: AIKnowledgeItem) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            ویرایش
          </Button>
          <Popconfirm
            title="آیا از حذف این آیتم اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="بله"
            cancelText="خیر"
          >
            <Button
              type="link"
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

  return (
    <div className="p-6">
      {/* هدر صفحه */}
      <div className="mb-6">
        <Title level={2}>
          <RobotOutlined className="ml-2" />
          مرکز هوش مصنوعی رستوران
        </Title>
        <Text type="secondary">
          مدیریت کامل سیستم‌های هوش مصنوعی: چت، ترجمه، آنالیتیکس و مدیریت مشتریان
        </Text>
      </div>

      {/* آمار کلی سیستم AI */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <MessageOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
              <div style={{ marginTop: '8px', fontSize: '18px', fontWeight: 'bold' }}>
                چت AI
              </div>
              <div style={{ color: '#52c41a', fontSize: '12px' }}>فعال</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <GlobalOutlined style={{ fontSize: '24px', color: '#52c41a' }} />
              <div style={{ marginTop: '8px', fontSize: '18px', fontWeight: 'bold' }}>
                12 زبان
              </div>
              <div style={{ color: '#52c41a', fontSize: '12px' }}>پشتیبانی می‌شود</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <BarChartOutlined style={{ fontSize: '24px', color: '#722ed1' }} />
              <div style={{ marginTop: '8px', fontSize: '18px', fontWeight: 'bold' }}>
                آنالیتیکس
              </div>
              <div style={{ color: '#52c41a', fontSize: '12px' }}>در حال نظارت</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <UserOutlined style={{ fontSize: '24px', color: '#fa8c16' }} />
              <div style={{ marginTop: '8px', fontSize: '18px', fontWeight: 'bold' }}>
                مشتریان هوشمند
              </div>
              <div style={{ color: '#52c41a', fontSize: '12px' }}>تحلیل می‌شود</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* تب‌های اصلی */}
      <Tabs defaultActiveKey="chat" type="card">
        {/* چت هوشمند */}
        <TabPane 
          tab={
            <span>
              <MessageOutlined />
              چت هوشمند
            </span>
          } 
          key="chat"
        >
          <Card>
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <RobotOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <Title level={3}>چت هوشمند AI</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
                سیستم چت پیشرفته با قابلیت‌های هوش مصنوعی و پشتیبانی چندزبانه
              </Text>
              <Button 
                type="primary" 
                size="large"
                onClick={() => router.push('/ai/chat')}
              >
                ورود به چت AI
              </Button>
            </div>
          </Card>
        </TabPane>

        {/* سیستم چندزبانه */}
        <TabPane 
          tab={
            <span>
              <GlobalOutlined />
              سیستم چندزبانه
            </span>
          } 
          key="multilingual"
        >
          <Card>
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <GlobalOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
              <Title level={3}>سیستم چندزبانه</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
                مدیریت ترجمه خودکار، تشخیص زبان و پشتیبانی از 12 زبان مختلف
              </Text>
              <Button 
                type="primary" 
                size="large"
                onClick={() => router.push('/ai/multilingual')}
              >
                ورود به پنل چندزبانه
              </Button>
            </div>
          </Card>
        </TabPane>

        {/* آنالیتیکس پیشرفته */}
        <TabPane 
          tab={
            <span>
              <BarChartOutlined />
              آنالیتیکس پیشرفته
            </span>
          } 
          key="analytics"
        >
          <Card>
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <BarChartOutlined style={{ fontSize: '48px', color: '#722ed1', marginBottom: '16px' }} />
              <Title level={3}>آنالیتیکس هوش مصنوعی</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
                تحلیل عملکرد سیستم، نظارت بر کیفیت پاسخ‌ها و آمار کامل استفاده
              </Text>
              <Button 
                type="primary" 
                size="large"
                onClick={() => router.push('/ai/analytics')}
              >
                ورود به پنل آنالیتیکس
              </Button>
            </div>
          </Card>
        </TabPane>

        {/* مدیریت هوشمند مشتریان */}
        <TabPane 
          tab={
            <span>
              <UserOutlined />
              مدیریت هوشمند مشتریان
            </span>
          } 
          key="smart-customer"
        >
          <Card>
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <UserOutlined style={{ fontSize: '48px', color: '#fa8c16', marginBottom: '16px' }} />
              <Title level={3}>مدیریت هوشمند مشتریان</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
                تحلیل رفتار مشتریان، شخصی‌سازی تجربه و پیش‌بینی ترک مشتری
              </Text>
              <Button 
                type="primary" 
                size="large"
                onClick={() => router.push('/ai/smart-customer')}
              >
                ورود به پنل مشتریان هوشمند
              </Button>
            </div>
          </Card>
        </TabPane>

        {/* بانک دانش */}
        <TabPane 
          tab={
            <span>
              <BookOutlined />
              بانک دانش
            </span>
          } 
          key="knowledge"
        >
          <Card>
            <div className="mb-4">
              <Row gutter={16} align="middle">
                <Col flex="auto">
                  <Space>
                    <Input
                      placeholder="جستجو در بانک دانش..."
                      prefix={<SearchOutlined />}
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      onPressEnter={fetchKnowledge}
                      style={{ width: 300 }}
                    />
                    <Select
                      placeholder="نوع دانش"
                      value={selectedType}
                      onChange={setSelectedType}
                      allowClear
                      style={{ width: 200 }}
                    >
                      {knowledgeTypes.map(type => (
                        <Select.Option key={type.value} value={type.value}>
                          {type.label}
                        </Select.Option>
                      ))}
                    </Select>
                    <Button
                      type="primary"
                      icon={<SearchOutlined />}
                      onClick={fetchKnowledge}
                    >
                      جستجو
                    </Button>
                  </Space>
                </Col>
                <Col>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingItem(null);
                      form.resetFields();
                      setModalVisible(true);
                    }}
                  >
                    افزودن دانش جدید
                  </Button>
                </Col>
              </Row>
            </div>

            <Table
              columns={columns}
              dataSource={knowledgeData}
              rowKey="id"
              loading={loading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `مجموع ${total} آیتم`
              }}
            />
          </Card>
        </TabPane>

        {/* تنظیمات */}
        <TabPane 
          tab={
            <span>
              <SettingOutlined />
              تنظیمات
            </span>
          } 
          key="settings"
        >
          <Card>
            <div className="mb-4">
              <Row justify="space-between" align="middle">
                <Col>
                  <Title level={4}>تنظیمات عمومی سیستم AI</Title>
                  <Text type="secondary">
                    پیکربندی رفتار و قابلیت‌های سیستم هوش مصنوعی
                  </Text>
                </Col>
                <Col>
                  <Button
                    type="primary"
                    icon={<SettingOutlined />}
                    onClick={() => setSettingsModalVisible(true)}
                  >
                    ویرایش تنظیمات
                  </Button>
                </Col>
              </Row>
            </div>

            <Divider />

            {aiSettings && (
              <Row gutter={[24, 16]}>
                <Col span={12}>
                  <Card size="small" title="وضعیت سیستم">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text strong>وضعیت: </Text>
                        <Tag color={aiSettings.isEnabled ? 'green' : 'red'}>
                          {aiSettings.isEnabled ? 'فعال' : 'غیرفعال'}
                        </Tag>
                      </div>
                      <div>
                        <Text strong>زبان پیشفرض: </Text>
                        <Tag>{languages.find(l => l.value === aiSettings.defaultLanguage)?.label}</Tag>
                      </div>
                      <div>
                        <Text strong>سبک پاسخ: </Text>
                        <Tag>{responseStyles.find(s => s.value === aiSettings.responseStyle)?.label}</Tag>
                      </div>
                    </Space>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card size="small" title="قابلیت‌ها">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text strong>سفارش‌دهی: </Text>
                        <Tag color={aiSettings.enableOrdering ? 'green' : 'red'}>
                          {aiSettings.enableOrdering ? 'فعال' : 'غیرفعال'}
                        </Tag>
                      </div>
                      <div>
                        <Text strong>رزرو میز: </Text>
                        <Tag color={aiSettings.enableReservation ? 'green' : 'red'}>
                          {aiSettings.enableReservation ? 'فعال' : 'غیرفعال'}
                        </Tag>
                      </div>
                      <div>
                        <Text strong>استفاده از ایموجی: </Text>
                        <Tag color={aiSettings.useEmoji ? 'green' : 'red'}>
                          {aiSettings.useEmoji ? 'فعال' : 'غیرفعال'}
                        </Tag>
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>
            )}
          </Card>
        </TabPane>
      </Tabs>

      {/* مودال افزودن/ویرایش دانش */}
      <Modal
        title={editingItem ? 'ویرایش دانش' : 'افزودن دانش جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingItem(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={{
            language: 'fa',
            isActive: true,
            priority: 0
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="نوع دانش"
                rules={[{ required: true, message: 'نوع دانش الزامی است' }]}
              >
                <Select placeholder="انتخاب نوع دانش">
                  {knowledgeTypes.map(type => (
                    <Select.Option key={type.value} value={type.value}>
                      {type.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="language"
                label="زبان"
                rules={[{ required: true, message: 'زبان الزامی است' }]}
              >
                <Select>
                  {languages.map(lang => (
                    <Select.Option key={lang.value} value={lang.value}>
                      {lang.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="title"
            label="عنوان (اختیاری)"
          >
            <Input placeholder="عنوان دانش..." />
          </Form.Item>

          <Form.Item
            name="data"
            label="محتوای دانش"
            rules={[{ required: true, message: 'محتوای دانش الزامی است' }]}
          >
            <TextArea
              rows={8}
              placeholder="محتوای دانش را وارد کنید..."
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="priority"
                label="اولویت"
              >
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="version"
                label="نسخه"
              >
                <Input placeholder="1.0" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="isActive"
                label="وضعیت"
                valuePropName="checked"
              >
                <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingItem(null);
                form.resetFields();
              }}>
                انصراف
              </Button>
              <Button type="primary" htmlType="submit">
                {editingItem ? 'ویرایش' : 'افزودن'}
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* مودال تنظیمات AI */}
      <Modal
        title="تنظیمات سیستم هوش مصنوعی"
        open={settingsModalVisible}
        onCancel={() => setSettingsModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={settingsForm}
          layout="vertical"
          onFinish={handleSaveSettings}
        >
          <Form.Item
            name="isEnabled"
            label="وضعیت سیستم"
            valuePropName="checked"
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="defaultLanguage"
                label="زبان پیشفرض"
                rules={[{ required: true, message: 'زبان پیشفرض الزامی است' }]}
              >
                <Select>
                  {languages.map(lang => (
                    <Select.Option key={lang.value} value={lang.value}>
                      {lang.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="responseStyle"
                label="سبک پاسخ"
                rules={[{ required: true, message: 'سبک پاسخ الزامی است' }]}
              >
                <Select>
                  {responseStyles.map(style => (
                    <Select.Option key={style.value} value={style.value}>
                      {style.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="supportedLanguages"
            label="زبان‌های پشتیبانی شده"
          >
            <Select mode="multiple" placeholder="انتخاب زبان‌ها">
              {languages.map(lang => (
                <Select.Option key={lang.value} value={lang.value}>
                  {lang.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Divider />

          <Title level={5}>قابلیت‌های سیستم</Title>
          
          <Form.Item
            name="enableOrdering"
            label="سفارش‌دهی"
            valuePropName="checked"
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <Form.Item
            name="enableReservation"
            label="رزرو میز"
            valuePropName="checked"
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <Form.Item
            name="useEmoji"
            label="استفاده از ایموجی"
            valuePropName="checked"
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <div style={{ textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button onClick={() => setSettingsModalVisible(false)}>
                انصراف
              </Button>
              <Button type="primary" htmlType="submit">
                ذخیره تنظیمات
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </div>
  );
}