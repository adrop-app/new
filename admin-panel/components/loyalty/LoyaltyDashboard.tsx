import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Tabs, Spin } from 'antd';
import { 
  UserOutlined, 
  TrophyOutlined, 
  GiftOutlined, 
  RiseOutlined,
  TeamOutlined,
  CrownOutlined
} from '@ant-design/icons';
import LoyaltyTiers from './LoyaltyTiers';
import LoyaltyMembers from './LoyaltyMembers';
import LoyaltyRewards from './LoyaltyRewards';
import LoyaltyPointsRules from './LoyaltyPointsRules';
import LoyaltySettings from './LoyaltySettings';
import LoyaltyReports from './LoyaltyReports';

// migrated from deprecated Tabs.TabPane to items API

interface DashboardData {
  summary: {
    totalMembers: number;
    activeMembers: number;
    totalTiers: number;
    totalRewards: number;
    participationRate: number;
    avgPointsPerMember: number;
  };
  points: {
    totalIssued: number;
    totalRedeemed: number;
    currentMonth: number;
    redemptionsThisMonth: number;
  };
  membersByTier: Array<{
    id: string;
    name: string;
    color: string;
    memberCount: number;
    percentage: number;
  }>;
}

const LoyaltyDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/loyalty/dashboard');
      const result = await response.json();
      
      if (result.success) {
        setDashboardData(result.data);
      }
    } catch (error) {
      console.error('خطا در دریافت آمار داشبورد:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderDashboardOverview = () => (
    <div>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="کل اعضا"
              value={dashboardData?.summary.totalMembers || 0}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="اعضای فعال"
              value={dashboardData?.summary.activeMembers || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="کل امتیازات صادر شده"
              value={dashboardData?.points.totalIssued || 0}
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="نرخ مشارکت"
              value={dashboardData?.summary.participationRate || 0}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="توزیع اعضا بر اساس سطح" className="h-80">
            {dashboardData?.membersByTier.map((tier, index) => (
              <div key={tier.id} className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div 
                    className="w-4 h-4 rounded-full mr-3"
                    style={{ backgroundColor: tier.color }}
                  />
                  <span>{tier.name}</span>
                </div>
                <div className="text-left">
                  <div className="font-bold">{tier.memberCount} نفر</div>
                  <div className="text-sm text-gray-500">{tier.percentage}%</div>
                </div>
              </div>
            ))}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="آمار امتیازات این ماه" className="h-80">
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="امتیازات کسب شده"
                  value={dashboardData?.points.currentMonth || 0}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="جوایز مصرف شده"
                  value={dashboardData?.points.redemptionsThisMonth || 0}
                  valueStyle={{ color: '#fa541c' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
        {/* CTA برای مدیریت کمپین‌ها در بازاریابی */}
        <Col xs={24}>
          <Card>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">مدیریت کمپین‌ها در بخش بازاریابی</div>
                <div className="text-gray-600 text-sm">برای ساخت و مدیریت کمپین‌های پیام‌رسانی و ترویجی به صفحه بازاریابی مراجعه کنید.</div>
              </div>
              <a href="/marketing" className="inline-flex items-center justify-center px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition">
                رفتن به بازاریابی
              </a>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">باشگاه مشتریان</h1>
        <p className="text-gray-600">مدیریت کامل سیستم وفاداری و برنامه امتیازدهی</p>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        size="large"
        items={[
          {
            key: 'dashboard',
            label: (
              <span>
                <TrophyOutlined />
                داشبورد
              </span>
            ),
            children: renderDashboardOverview(),
          },
          {
            key: 'tiers',
            label: (
              <span>
                <CrownOutlined />
                سطوح وفاداری
              </span>
            ),
            children: <LoyaltyTiers />,
          },
          {
            key: 'members',
            label: (
              <span>
                <UserOutlined />
                اعضا
              </span>
            ),
            children: <LoyaltyMembers />,
          },
          {
            key: 'points-rules',
            label: (
              <span>
                <RiseOutlined />
                قوانین امتیازدهی
              </span>
            ),
            children: <LoyaltyPointsRules />,
          },
          {
            key: 'rewards',
            label: (
              <span>
                <GiftOutlined />
                جوایز
              </span>
            ),
            children: <LoyaltyRewards />,
          },
          {
            key: 'settings',
            label: 'تنظیمات',
            children: <LoyaltySettings />,
          },
          {
            key: 'reports',
            label: 'گزارشات',
            children: <LoyaltyReports />,
          },
        ]}
      />
    </div>
  );
};

export default LoyaltyDashboard;
