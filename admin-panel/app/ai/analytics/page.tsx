'use client';

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Row,
  Col,
  Statistic,
  Progress,
  Table,
  Select,
  DatePicker,
  Space,
  Tag,
  Tooltip,
  Badge
} from 'antd';
import { 
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  UserOutlined,
  MessageOutlined,
  GlobalOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface AnalyticsData {
  totalConversations: number;
  totalMessages: number;
  averageResponseTime: number;
  satisfactionRate: number;
  languageDistribution: { [key: string]: number };
  dailyStats: Array<{ date: string; conversations: number; messages: number }>;
  topQuestions: Array<{ question: string; count: number; category: string }>;
  systemHealth: {
    aiEngine: string;
    database: string;
    multilingual: string;
    smartCustomer: string;
  };
}

const languages = {
  fa: '🇮🇷 فارسی',
  en: '🇺🇸 انگلیسی', 
  ar: '🇸🇦 عربی',
  tr: '🇹🇷 ترکی',
  fr: '🇫🇷 فرانسوی',
  de: '🇩🇪 آلمانی',
  es: '🇪🇸 اسپانیایی',
  it: '🇮🇹 ایتالیایی',
  ru: '🇷🇺 روسی',
  zh: '🇨🇳 چینی',
  ja: '🇯🇵 ژاپنی',
  ko: '🇰🇷 کره‌ای'
};

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalConversations: 1247,
    totalMessages: 8934,
    averageResponseTime: 0.8,
    satisfactionRate: 94.2,
    languageDistribution: {
      fa: 65,
      en: 20,
      ar: 8,
      tr: 4,
      fr: 2,
      de: 1
    },
    dailyStats: [
      { date: '2024-01-15', conversations: 45, messages: 234 },
      { date: '2024-01-16', conversations: 52, messages: 287 },
      { date: '2024-01-17', conversations: 48, messages: 256 },
      { date: '2024-01-18', conversations: 61, messages: 342 },
      { date: '2024-01-19', conversations: 55, messages: 298 }
    ],
    topQuestions: [
      { question: 'منوی امروز چیست؟', count: 156, category: 'menu' },
      { question: 'ساعت کاری رستوران؟', count: 134, category: 'info' },
      { question: 'چطور رزرو کنم؟', count: 98, category: 'reservation' },
      { question: 'قیمت غذاها چقدر است؟', count: 87, category: 'pricing' },
      { question: 'آدرس رستوران کجاست؟', count: 76, category: 'location' }
    ],
    systemHealth: {
      aiEngine: 'healthy',
      database: 'healthy', 
      multilingual: 'healthy',
      smartCustomer: 'warning'
    }
  });

  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState('7d');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/ai/analytics?range=${timeRange}`);
      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const getHealthColor = (status: string) => {
    switch(status) {
      case 'healthy': return 'green';
      case 'warning': return 'orange';
      case 'error': return 'red';
      default: return 'gray';
    }
  };

  const getHealthIcon = (status: string) => {
    switch(status) {
      case 'healthy': return <CheckCircleOutlined />;
      case 'warning': return <ExclamationCircleOutlined />;
      case 'error': return <ExclamationCircleOutlined />;
      default: return <ClockCircleOutlined />;
    }
  };

  const topQuestionsColumns = [
    {
      title: 'سوال',
      dataIndex: 'question',
      key: 'question',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'دسته‌بندی',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => {
        const categoryColors: { [key: string]: string } = {
          menu: 'blue',
          info: 'green',
          reservation: 'orange',
          pricing: 'purple',
          location: 'red'
        };
        return <Tag color={categoryColors[category]}>{category}</Tag>;
      }
    },
    {
      title: 'تعداد',
      dataIndex: 'count',
      key: 'count',
      sorter: (a: any, b: any) => a.count - b.count,
      render: (count: number) => <Badge count={count} style={{ backgroundColor: '#52c41a' }} />
    }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <Title level={2}>
          <BarChartOutlined className="ml-2" />
          آنالیتیکس هوش مصنوعی
        </Title>
        <Text type="secondary">
          تحلیل عملکرد و آمار کامل سیستم‌های هوش مصنوعی
        </Text>
      </div>

      <div className="mb-6">
        <Space>
          <Text strong>بازه زمانی:</Text>
          <Select
            value={timeRange}
            onChange={setTimeRange}
            style={{ width: 150 }}
          >
            <Select.Option value="1d">امروز</Select.Option>
            <Select.Option value="7d">هفته گذشته</Select.Option>
            <Select.Option value="30d">ماه گذشته</Select.Option>
            <Select.Option value="90d">سه ماه گذشته</Select.Option>
          </Select>
          <RangePicker />
        </Space>
      </div>

      {/* آمار کلی */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="مجموع مکالمات"
              value={analyticsData.totalConversations}
              prefix={<MessageOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="مجموع پیام‌ها"
              value={analyticsData.totalMessages}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="زمان پاسخ متوسط"
              value={analyticsData.averageResponseTime}
              suffix="ثانیه"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
              precision={1}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="نرخ رضایت"
              value={analyticsData.satisfactionRate}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#eb2f96' }}
              precision={1}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        {/* توزیع زبان‌ها */}
        <Col xs={24} lg={12}>
          <Card title={
            <span>
              <GlobalOutlined className="ml-2" />
              توزیع زبان‌های استفاده شده
            </span>
          }>
            <div className="space-y-3">
              {Object.entries(analyticsData.languageDistribution).map(([lang, percentage]) => (
                <div key={lang}>
                  <div className="flex justify-between mb-1">
                    <Text>{languages[lang as keyof typeof languages]}</Text>
                    <Text strong>{percentage}%</Text>
                  </div>
                  <Progress 
                    percent={percentage} 
                    size="small" 
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* وضعیت سلامت سیستم */}
        <Col xs={24} lg={12}>
          <Card title={
            <span>
              <PieChartOutlined className="ml-2" />
              وضعیت سلامت سیستم
            </span>
          }>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>موتور هوش مصنوعی</span>
                <Badge 
                  status={getHealthColor(analyticsData.systemHealth.aiEngine) as any} 
                  text={
                    <span>
                      {getHealthIcon(analyticsData.systemHealth.aiEngine)}
                      <span className="ml-1">
                        {analyticsData.systemHealth.aiEngine === 'healthy' ? 'سالم' : 'خطا'}
                      </span>
                    </span>
                  }
                />
              </div>
              <div className="flex justify-between items-center">
                <span>پایگاه داده</span>
                <Badge 
                  status={getHealthColor(analyticsData.systemHealth.database) as any} 
                  text={
                    <span>
                      {getHealthIcon(analyticsData.systemHealth.database)}
                      <span className="ml-1">
                        {analyticsData.systemHealth.database === 'healthy' ? 'سالم' : 'خطا'}
                      </span>
                    </span>
                  }
                />
              </div>
              <div className="flex justify-between items-center">
                <span>سیستم چندزبانه</span>
                <Badge 
                  status={getHealthColor(analyticsData.systemHealth.multilingual) as any} 
                  text={
                    <span>
                      {getHealthIcon(analyticsData.systemHealth.multilingual)}
                      <span className="ml-1">
                        {analyticsData.systemHealth.multilingual === 'healthy' ? 'سالم' : 'خطا'}
                      </span>
                    </span>
                  }
                />
              </div>
              <div className="flex justify-between items-center">
                <span>مدیریت هوشمند مشتریان</span>
                <Badge 
                  status={getHealthColor(analyticsData.systemHealth.smartCustomer) as any} 
                  text={
                    <span>
                      {getHealthIcon(analyticsData.systemHealth.smartCustomer)}
                      <span className="ml-1">
                        {analyticsData.systemHealth.smartCustomer === 'healthy' ? 'سالم' : 
                         analyticsData.systemHealth.smartCustomer === 'warning' ? 'هشدار' : 'خطا'}
                      </span>
                    </span>
                  }
                />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* آمار روزانه */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col span={24}>
          <Card title={
            <span>
              <LineChartOutlined className="ml-2" />
              آمار روزانه (5 روز گذشته)
            </span>
          }>
            <Row gutter={[16, 16]}>
              {analyticsData.dailyStats.map((stat, index) => (
                <Col key={index} xs={24} sm={12} md={8} lg={4}>
                  <Card size="small">
                    <div className="text-center">
                      <Text type="secondary" className="block">
                        {new Date(stat.date).toLocaleDateString('fa-IR')}
                      </Text>
                      <div className="mt-2">
                        <Text strong className="block">{stat.conversations}</Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>مکالمه</Text>
                      </div>
                      <div className="mt-1">
                        <Text strong className="block">{stat.messages}</Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>پیام</Text>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>

      {/* سوالات پرتکرار */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title={
            <span>
              <BarChartOutlined className="ml-2" />
              سوالات پرتکرار
            </span>
          }>
            <Table
              columns={topQuestionsColumns}
              dataSource={analyticsData.topQuestions}
              rowKey="question"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}