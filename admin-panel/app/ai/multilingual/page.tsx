'use client';

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Row,
  Col,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Switch,
  Statistic,
  Progress,
  Tabs,
  Alert
} from 'antd';
import { 
  GlobalOutlined,
  TranslationOutlined,
  EditOutlined,
  PlusOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  WarningOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface Translation {
  id: string;
  key: string;
  originalText: string;
  translations: { [langCode: string]: string };
  category: string;
  status: 'completed' | 'pending' | 'error';
  lastUpdated: Date;
}

interface LanguageStats {
  code: string;
  name: string;
  flag: string;
  completion: number;
  totalTexts: number;
  translatedTexts: number;
  enabled: boolean;
}

const availableLanguages = [
  { code: 'fa', name: 'فارسی', flag: '🇮🇷', nativeName: 'فارسی' },
  { code: 'en', name: 'انگلیسی', flag: '🇺🇸', nativeName: 'English' },
  { code: 'ar', name: 'عربی', flag: '🇸🇦', nativeName: 'العربية' },
  { code: 'tr', name: 'ترکی', flag: '🇹🇷', nativeName: 'Türkçe' },
  { code: 'fr', name: 'فرانسوی', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'de', name: 'آلمانی', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'es', name: 'اسپانیایی', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'it', name: 'ایتالیایی', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'ru', name: 'روسی', flag: '🇷🇺', nativeName: 'Русский' },
  { code: 'zh', name: 'چینی', flag: '🇨🇳', nativeName: '中文' },
  { code: 'ja', name: 'ژاپنی', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'ko', name: 'کره‌ای', flag: '🇰🇷', nativeName: '한국어' }
];

const categories = [
  { value: 'menu', label: 'منو' },
  { value: 'ui', label: 'رابط کاربری' },
  { value: 'messages', label: 'پیام‌ها' },
  { value: 'notifications', label: 'اعلان‌ها' },
  { value: 'errors', label: 'خطاها' },
  { value: 'general', label: 'عمومی' }
];

export default function MultilingualPage() {
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [languageStats, setLanguageStats] = useState<LanguageStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTranslation, setEditingTranslation] = useState<Translation | null>(null);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('stats');
  const [autoTranslateLoading, setAutoTranslateLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Mock data - در واقعیت از API دریافت می‌شود
      const mockStats: LanguageStats[] = availableLanguages.map(lang => ({
        code: lang.code,
        name: lang.name,
        flag: lang.flag,
        completion: Math.floor(Math.random() * 40) + 60, // 60-100%
        totalTexts: 450,
        translatedTexts: Math.floor(Math.random() * 200) + 250,
        enabled: ['fa', 'en', 'ar', 'tr'].includes(lang.code)
      }));

      const mockTranslations: Translation[] = [
        {
          id: '1',
          key: 'welcome_message',
          originalText: 'به رستوران ما خوش آمدید',
          translations: {
            en: 'Welcome to our restaurant',
            ar: 'مرحباً بكم في مطعمنا',
            tr: 'Restoranımıza hoş geldiniz'
          },
          category: 'messages',
          status: 'completed',
          lastUpdated: new Date()
        },
        {
          id: '2', 
          key: 'menu_title',
          originalText: 'منوی غذا',
          translations: {
            en: 'Food Menu',
            ar: 'قائمة الطعام',
            tr: 'Yemek Menüsü'
          },
          category: 'menu',
          status: 'completed',
          lastUpdated: new Date()
        }
      ];

      setLanguageStats(mockStats);
      setTranslations(mockTranslations);
    } catch (error) {
      message.error('خطا در دریافت اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLanguageToggle = async (langCode: string, enabled: boolean) => {
    try {
      const response = await fetch('/api/ai/multilingual/languages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: langCode, enabled })
      });

      if (response.ok) {
        setLanguageStats(prev => 
          prev.map(lang => 
            lang.code === langCode ? { ...lang, enabled } : lang
          )
        );
        message.success(enabled ? 'زبان فعال شد' : 'زبان غیرفعال شد');
      }
    } catch (error) {
      message.error('خطا در به‌روزرسانی زبان');
    }
  };

  const handleAutoTranslate = async (translationId: string, targetLang: string) => {
    setAutoTranslateLoading(true);
    try {
      const response = await fetch('/api/ai/multilingual/auto-translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ translationId, targetLanguage: targetLang })
      });

      if (response.ok) {
        const data = await response.json();
        message.success('ترجمه خودکار انجام شد');
        fetchData(); // بروزرسانی داده‌ها
      }
    } catch (error) {
      message.error('خطا در ترجمه خودکار');
    } finally {
      setAutoTranslateLoading(false);
    }
  };

  const handleSaveTranslation = async (values: any) => {
    try {
      const url = editingTranslation 
        ? `/api/ai/multilingual/translations/${editingTranslation.id}`
        : '/api/ai/multilingual/translations';
      
      const method = editingTranslation ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });

      if (response.ok) {
        message.success(editingTranslation ? 'ترجمه ویرایش شد' : 'ترجمه جدید اضافه شد');
        setModalVisible(false);
        form.resetFields();
        setEditingTranslation(null);
        fetchData();
      }
    } catch (error) {
      message.error('خطا در ذخیره ترجمه');
    }
  };

  const translationColumns = [
    {
      title: 'کلید',
      dataIndex: 'key',
      key: 'key',
      render: (text: string) => <Text code>{text}</Text>
    },
    {
      title: 'متن اصلی',
      dataIndex: 'originalText',
      key: 'originalText',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'دسته‌بندی',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => {
        const cat = categories.find(c => c.value === category);
        return <Tag>{cat?.label || category}</Tag>;
      }
    },
    {
      title: 'وضعیت',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusConfig = {
          completed: { color: 'green', text: 'کامل', icon: <CheckCircleOutlined /> },
          pending: { color: 'orange', text: 'در انتظار', icon: <LoadingOutlined /> },
          error: { color: 'red', text: 'خطا', icon: <WarningOutlined /> }
        };
        const config = statusConfig[status as keyof typeof statusConfig];
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        );
      }
    },
    {
      title: 'زبان‌های ترجمه شده',
      key: 'translations',
      render: (record: Translation) => (
        <div>
          {Object.keys(record.translations).map(lang => {
            const langInfo = availableLanguages.find(l => l.code === lang);
            return (
              <Tag key={lang} style={{ margin: '2px' }}>
                {langInfo?.flag} {langInfo?.name}
              </Tag>
            );
          })}
        </div>
      )
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (record: Translation) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingTranslation(record);
              form.setFieldsValue(record);
              setModalVisible(true);
            }}
          >
            ویرایش
          </Button>
          <Button
            type="text"
            icon={<TranslationOutlined />}
            loading={autoTranslateLoading}
            onClick={() => handleAutoTranslate(record.id, 'en')}
          >
            ترجمه خودکار
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <Title level={2}>
          <GlobalOutlined className="ml-2" />
          سیستم چندزبانه
        </Title>
        <Text type="secondary">
          مدیریت ترجمه‌ها و پشتیبانی از زبان‌های مختلف
        </Text>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane 
          tab={
            <span>
              <GlobalOutlined />
              آمار زبان‌ها
            </span>
          } 
          key="stats"
        >
          <Row gutter={[16, 16]} className="mb-6">
            <Col span={24}>
              <Alert
                message="وضعیت سیستم چندزبانه"
                description="سیستم با موفقیت راه‌اندازی شده و آماده ترجمه خودکار است."
                type="success"
                showIcon
                className="mb-4"
              />
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            {languageStats.map(lang => (
              <Col key={lang.code} xs={24} sm={12} md={8} lg={6}>
                <Card
                  title={
                    <div className="flex items-center justify-between">
                      <span>
                        {lang.flag} {lang.name}
                      </span>
                      <Switch
                        size="small"
                        checked={lang.enabled}
                        onChange={(checked) => handleLanguageToggle(lang.code, checked)}
                      />
                    </div>
                  }
                  size="small"
                >
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <Text type="secondary">پیشرفت ترجمه</Text>
                        <Text strong>{lang.completion}%</Text>
                      </div>
                      <Progress 
                        percent={lang.completion} 
                        size="small"
                        strokeColor={lang.completion > 80 ? '#52c41a' : '#faad14'}
                      />
                    </div>
                    <div className="flex justify-between">
                      <Text type="secondary">ترجمه شده:</Text>
                      <Text>{lang.translatedTexts}/{lang.totalTexts}</Text>
                    </div>
                    <Tag color={lang.enabled ? 'green' : 'default'}>
                      {lang.enabled ? 'فعال' : 'غیرفعال'}
                    </Tag>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </TabPane>

        <TabPane 
          tab={
            <span>
              <TranslationOutlined />
              مدیریت ترجمه‌ها
            </span>
          } 
          key="translations"
        >
          <Card>
            <div className="mb-4">
              <Row justify="space-between" align="middle">
                <Col>
                  <Space>
                    <Select
                      placeholder="فیلتر بر اساس دسته‌بندی"
                      allowClear
                      style={{ width: 200 }}
                    >
                      {categories.map(cat => (
                        <Select.Option key={cat.value} value={cat.value}>
                          {cat.label}
                        </Select.Option>
                      ))}
                    </Select>
                    <Select
                      placeholder="فیلتر بر اساس زبان"
                      allowClear
                      style={{ width: 150 }}
                    >
                      {availableLanguages.map(lang => (
                        <Select.Option key={lang.code} value={lang.code}>
                          {lang.flag} {lang.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Space>
                </Col>
                <Col>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingTranslation(null);
                      form.resetFields();
                      setModalVisible(true);
                    }}
                  >
                    افزودن ترجمه جدید
                  </Button>
                </Col>
              </Row>
            </div>

            <Table
              columns={translationColumns}
              dataSource={translations}
              rowKey="id"
              loading={loading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `مجموع ${total} ترجمه`
              }}
            />
          </Card>
        </TabPane>
      </Tabs>

      <Modal
        title={editingTranslation ? 'ویرایش ترجمه' : 'افزودن ترجمه جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingTranslation(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveTranslation}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="key"
                label="کلید ترجمه"
                rules={[{ required: true, message: 'کلید ترجمه الزامی است' }]}
              >
                <Input placeholder="welcome_message" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="دسته‌بندی"
                rules={[{ required: true, message: 'دسته‌بندی الزامی است' }]}
              >
                <Select placeholder="انتخاب دسته‌بندی">
                  {categories.map(cat => (
                    <Select.Option key={cat.value} value={cat.value}>
                      {cat.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="originalText"
            label="متن اصلی (فارسی)"
            rules={[{ required: true, message: 'متن اصلی الزامی است' }]}
          >
            <TextArea rows={3} placeholder="متن اصلی را وارد کنید..." />
          </Form.Item>

          <Title level={5}>ترجمه‌ها</Title>
          {availableLanguages.slice(1).map(lang => (
            <Form.Item
              key={lang.code}
              name={['translations', lang.code]}
              label={`${lang.flag} ${lang.name} (${lang.nativeName})`}
            >
              <TextArea rows={2} placeholder={`ترجمه به ${lang.name}...`} />
            </Form.Item>
          ))}

          <div className="flex justify-end space-x-2">
            <Button onClick={() => setModalVisible(false)}>
              انصراف
            </Button>
            <Button type="primary" htmlType="submit">
              {editingTranslation ? 'ویرایش' : 'افزودن'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}