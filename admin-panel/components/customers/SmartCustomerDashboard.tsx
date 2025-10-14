// ===============================================
// 🤖 Smart Customer Management Dashboard
// ===============================================

'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Descriptions,
  Progress,
  Timeline,
  Avatar,
  Tabs,
  List,
  message,
  Tooltip,
  Badge,
  Spin
} from 'antd';
import {
  UserOutlined,
  StarOutlined,
  TrophyOutlined,
  WarningOutlined,
  GiftOutlined,
  BulbOutlined,
  ReloadOutlined,
  SendOutlined,
  AimOutlined,
  HeartOutlined,
  DollarOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { TabPane } = Tabs;

interface CustomerProfile {
  customerId: string;
  preferences: {
    favoriteCategories: string[];
    dislikedCategories: string[];
    priceRange: { min: number; max: number };
    dietaryRestrictions: string[];
    orderFrequency: 'low' | 'medium' | 'high';
    timePreferences: string[];
  };
  patterns: {
    orderTimes: number[];
    orderDays: number[];
    averageOrderValue: number;
    seasonalTrends: { [season: string]: number };
  };
  segments: string[];
  lastUpdated: Date;
}

interface CustomerInsight {
  customerId: string;
  insights: Array<{
    type: 'behavior' | 'preference' | 'risk' | 'opportunity';
    title: string;
    description: string;
    confidence: number;
    actionable: boolean;
    suggestedActions: string[];
  }>;
  score: {
    loyalty: number;
    satisfaction: number;
    lifetime_value: number;
    churn_risk: number;
  };
  trends: {
    orderFrequency: 'increasing' | 'decreasing' | 'stable';
    spendingPattern: 'increasing' | 'decreasing' | 'stable';
    engagement: 'high' | 'medium' | 'low';
  };
}

interface PersonalizationData {
  recommendations: Array<{
    itemId: string;
    itemName: string;
    confidence: number;
    reason: string;
  }>;
  promotions: Array<{
    type: 'discount' | 'free_item' | 'bundle';
    value: number;
    description: string;
    validUntil: Date;
  }>;
  messages: Array<{
    type: 'welcome' | 'return' | 'special' | 'birthday';
    content: string;
    priority: number;
  }>;
}

const SmartCustomerDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [customerInsights, setCustomerInsights] = useState<CustomerInsight | null>(null);
  const [personalization, setPersonalization] = useState<PersonalizationData | null>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [segments, setSegments] = useState<any>(null);

  // Mock customers data
  const [customers] = useState([
    {
      id: 'cust_001',
      name: 'علی احمدی',
      phone: '09123456789',
      totalOrders: 25,
      totalSpent: 2850000,
      lastOrder: '2024-01-20',
      loyaltyScore: 89,
      churnRisk: 15,
      segment: 'VIP',
      avatar: null
    },
    {
      id: 'cust_002', 
      name: 'مریم حسینی',
      phone: '09123456790',
      totalOrders: 12,
      totalSpent: 980000,
      lastOrder: '2024-01-18',
      loyaltyScore: 72,
      churnRisk: 25,
      segment: 'مشتری منظم',
      avatar: null
    },
    {
      id: 'cust_003',
      name: 'محمد کریمی', 
      phone: '09123456791',
      totalOrders: 3,
      totalSpent: 345000,
      lastOrder: '2024-01-15',
      loyaltyScore: 45,
      churnRisk: 60,
      segment: 'مشتری جدید',
      avatar: null
    },
    {
      id: 'cust_004',
      name: 'زهرا محمدی',
      phone: '09123456792', 
      totalOrders: 18,
      totalSpent: 1250000,
      lastOrder: '2023-12-20',
      loyaltyScore: 56,
      churnRisk: 78,
      segment: 'در معرض ترک',
      avatar: null
    }
  ]);

  useEffect(() => {
    fetchStats();
    fetchSegments();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai/smart-customer?action=stats');
      const result = await response.json();
      
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      message.error('خطا در دریافت آمار');
    } finally {
      setLoading(false);
    }
  };

  const fetchSegments = async () => {
    try {
      const response = await fetch('/api/ai/smart-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'segment_customers', customerId: 'any' })
      });
      const result = await response.json();
      
      if (result.success) {
        setSegments(result.data);
      }
    } catch (error) {
      console.error('Error fetching segments:', error);
    }
  };

  const analyzeCustomer = async (customerId: string) => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai/smart-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyze', customerId })
      });
      const result = await response.json();
      
      if (result.success) {
        setCustomerProfile(result.data.behavior);
        setCustomerInsights(result.data.insights);
        setPersonalization(result.data.personalization);
        setDetailsModalVisible(true);
      } else {
        message.error('خطا در تحلیل مشتری');
      }
    } catch (error) {
      console.error('Error analyzing customer:', error);
      message.error('خطا در تحلیل مشتری');
    } finally {
      setLoading(false);
    }
  };

  const triggerCampaign = async (customerId: string) => {
    try {
      const response = await fetch('/api/ai/smart-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'trigger_campaign', customerId })
      });
      const result = await response.json();
      
      if (result.success) {
        message.success(`کمپین برای مشتری راه‌اندازی شد (${result.data.estimatedEngagement}% تعامل پیش‌بینی شده)`);
      }
    } catch (error) {
      console.error('Error triggering campaign:', error);
      message.error('خطا در راه‌اندازی کمپین');
    }
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'VIP': return 'gold';
      case 'مشتری منظم': return 'blue';
      case 'مشتری جدید': return 'green';
      case 'در معرض ترک': return 'red';
      default: return 'default';
    }
  };

  const getChurnRiskColor = (risk: number) => {
    if (risk < 30) return 'success';
    if (risk < 60) return 'warning';
    return 'exception';
  };

  const customerColumns = [
    {
      title: 'مشتری',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: any) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 'bold' }}>{name}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.phone}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'بخش',
      dataIndex: 'segment',
      key: 'segment',
      render: (segment: string) => (
        <Tag color={getSegmentColor(segment)}>{segment}</Tag>
      ),
    },
    {
      title: 'تعداد سفارش',
      dataIndex: 'totalOrders',
      key: 'totalOrders',
      sorter: (a: any, b: any) => a.totalOrders - b.totalOrders,
    },
    {
      title: 'مجموع خرید',
      dataIndex: 'totalSpent',
      key: 'totalSpent',
      render: (amount: number) => `${amount.toLocaleString()} تومان`,
      sorter: (a: any, b: any) => a.totalSpent - b.totalSpent,
    },
    {
      title: 'امتیاز وفاداری',
      dataIndex: 'loyaltyScore',
      key: 'loyaltyScore',
      render: (score: number) => (
        <Progress
          percent={score}
          size="small"
          status={score > 80 ? 'success' : score > 50 ? 'active' : 'exception'}
          showInfo={false}
        />
      ),
      sorter: (a: any, b: any) => a.loyaltyScore - b.loyaltyScore,
    },
    {
      title: 'ریسک ترک',
      dataIndex: 'churnRisk',
      key: 'churnRisk',
      render: (risk: number) => (
        <Progress
          percent={risk}
          size="small"
          status={getChurnRiskColor(risk)}
          showInfo={true}
        />
      ),
      sorter: (a: any, b: any) => a.churnRisk - b.churnRisk,
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_, record: any) => (
        <Space>
          <Tooltip title="تحلیل رفتار">
            <Button
              size="small"
              icon={<BulbOutlined />}
              onClick={() => {
                setSelectedCustomer(record);
                analyzeCustomer(record.id);
              }}
            />
          </Tooltip>
          <Tooltip title="راه‌اندازی کمپین">
            <Button
              size="small"
              icon={<SendOutlined />}
              type="primary"
              onClick={() => triggerCampaign(record.id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1>🤖 مدیریت هوشمند مشتریان</h1>
        <p>تحلیل رفتار، شخصی‌سازی و بهینه‌سازی تجربه مشتری</p>
      </div>

      {/* آمار کلی */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="مشتریان تحلیل شده"
              value={stats?.totalAnalyzed || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="مشتریان پرارزش"
              value={stats?.highValueCustomers || 0}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="در معرض ترک"
              value={stats?.churnRiskCustomers || 0}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="دقت شخصی‌سازی"
              value={stats?.personalizationAccuracy || 0}
              suffix="%"
              prefix={<AimOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* بخش‌بندی مشتریان */}
      {segments && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col span={24}>
            <Card title="بخش‌بندی مشتریان" extra={
              <Button icon={<ReloadOutlined />} onClick={fetchSegments}>
                به‌روزرسانی
              </Button>
            }>
              <Row gutter={[16, 16]}>
                {segments.segments.map((segment: any, index: number) => (
                  <Col xs={24} sm={12} md={6} key={index}>
                    <Card size="small">
                      <Statistic
                        title={segment.name}
                        value={segment.count}
                        suffix={`از ${segments.totalCustomers}`}
                        prefix={
                          <Badge 
                            color={getSegmentColor(segment.name)} 
                            style={{ marginRight: '8px' }}
                          />
                        }
                      />
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                        {segment.description}
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>
        </Row>
      )}

      {/* جدول مشتریان */}
      <Card 
        title="لیست مشتریان" 
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchStats}>
            به‌روزرسانی
          </Button>
        }
      >
        <Table
          columns={customerColumns}
          dataSource={customers}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} مشتری`
          }}
        />
      </Card>

      {/* مودال جزئیات مشتری */}
      <Modal
        title={`تحلیل مشتری: ${selectedCustomer?.name}`}
        open={detailsModalVisible}
        onCancel={() => setDetailsModalVisible(false)}
        footer={null}
        width={1000}
        centered
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>در حال تحلیل رفتار مشتری...</div>
          </div>
        ) : (
          <Tabs defaultActiveKey="profile">
            <TabPane tab="پروفایل رفتاری" key="profile">
              {customerProfile && (
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card title="ترجیحات" size="small">
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="دسته‌های محبوب">
                          {customerProfile.preferences.favoriteCategories.map(cat => (
                            <Tag key={cat} color="blue">{cat}</Tag>
                          ))}
                        </Descriptions.Item>
                        <Descriptions.Item label="فراوانی سفارش">
                          <Tag color={
                            customerProfile.preferences.orderFrequency === 'high' ? 'green' :
                            customerProfile.preferences.orderFrequency === 'medium' ? 'orange' : 'red'
                          }>
                            {customerProfile.preferences.orderFrequency === 'high' ? 'بالا' :
                             customerProfile.preferences.orderFrequency === 'medium' ? 'متوسط' : 'پایین'}
                          </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="زمان‌های مورد علاقه">
                          {customerProfile.preferences.timePreferences.map(time => (
                            <Tag key={time}>{time}</Tag>
                          ))}
                        </Descriptions.Item>
                        <Descriptions.Item label="بازه قیمت">
                          {customerProfile.preferences.priceRange.min.toLocaleString()} - {' '}
                          {customerProfile.preferences.priceRange.max.toLocaleString()} تومان
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="الگوهای رفتاری" size="small">
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="ساعات محبوب سفارش">
                          {customerProfile.patterns.orderTimes.map(hour => (
                            <Tag key={hour}>{hour}:00</Tag>
                          ))}
                        </Descriptions.Item>
                        <Descriptions.Item label="میانگین مبلغ سفارش">
                          {customerProfile.patterns.averageOrderValue.toLocaleString()} تومان
                        </Descriptions.Item>
                        <Descriptions.Item label="بخش‌ها">
                          {customerProfile.segments.map(segment => (
                            <Tag key={segment} color={getSegmentColor(segment)}>
                              {segment}
                            </Tag>
                          ))}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                </Row>
              )}
            </TabPane>

            <TabPane tab="بینش‌ها و امتیازها" key="insights">
              {customerInsights && (
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card title="امتیازهای مشتری" size="small">
                      <Row gutter={[16, 16]}>
                        <Col span={12}>
                          <Statistic
                            title="وفاداری"
                            value={customerInsights.score.loyalty}
                            suffix="/100"
                            prefix={<HeartOutlined />}
                            valueStyle={{ 
                              color: customerInsights.score.loyalty > 70 ? '#52c41a' : '#faad14' 
                            }}
                          />
                        </Col>
                        <Col span={12}>
                          <Statistic
                            title="رضایت"
                            value={customerInsights.score.satisfaction}
                            suffix="/100"
                            prefix={<StarOutlined />}
                            valueStyle={{ 
                              color: customerInsights.score.satisfaction > 70 ? '#52c41a' : '#faad14' 
                            }}
                          />
                        </Col>
                        <Col span={12}>
                          <Statistic
                            title="ارزش مادام‌العمر"
                            value={customerInsights.score.lifetime_value}
                            prefix={<DollarOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                            formatter={(value) => `${value?.toLocaleString()} تومان`}
                          />
                        </Col>
                        <Col span={12}>
                          <Statistic
                            title="ریسک ترک"
                            value={customerInsights.score.churn_risk}
                            suffix="/100"
                            prefix={<WarningOutlined />}
                            valueStyle={{ 
                              color: customerInsights.score.churn_risk > 60 ? '#ff4d4f' : '#52c41a' 
                            }}
                          />
                        </Col>
                      </Row>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="بینش‌های رفتاری" size="small">
                      <List
                        size="small"
                        dataSource={customerInsights.insights.slice(0, 4)}
                        renderItem={insight => (
                          <List.Item>
                            <List.Item.Meta
                              title={insight.title}
                              description={insight.description}
                            />
                            <Progress
                              percent={insight.confidence * 100}
                              size="small"
                              showInfo={false}
                            />
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                </Row>
              )}
            </TabPane>

            <TabPane tab="شخصی‌سازی" key="personalization">
              {personalization && (
                <Row gutter={[16, 16]}>
                  <Col span={8}>
                    <Card title="پیشنهادات" size="small">
                      <List
                        size="small"
                        dataSource={personalization.recommendations}
                        renderItem={rec => (
                          <List.Item>
                            <List.Item.Meta
                              title={rec.itemName}
                              description={rec.reason}
                            />
                            <Progress
                              percent={rec.confidence * 100}
                              size="small"
                              showInfo={false}
                            />
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card title="تخفیفات پیشنهادی" size="small">
                      <List
                        size="small"
                        dataSource={personalization.promotions}
                        renderItem={promo => (
                          <List.Item>
                            <List.Item.Meta
                              title={promo.description}
                              description={`${promo.value}${promo.type === 'discount' ? '%' : ''} تخفیف`}
                            />
                            <Tag icon={<GiftOutlined />} color="orange">
                              {promo.type}
                            </Tag>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card title="پیام‌های شخصی" size="small">
                      <List
                        size="small"
                        dataSource={personalization.messages}
                        renderItem={msg => (
                          <List.Item>
                            <List.Item.Meta
                              title={msg.content}
                              description={`نوع: ${msg.type}`}
                            />
                            <Badge count={msg.priority} />
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                </Row>
              )}
            </TabPane>
          </Tabs>
        )}
      </Modal>
    </div>
  );
};

export default SmartCustomerDashboard;