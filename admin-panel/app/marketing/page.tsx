'use client';

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Tabs, 
  Row, 
  Col, 
  Statistic, 
  Progress, 
  Table, 
  Button, 
  Tag, 
  Space,
  Typography,
  Spin,
  Alert,
  Tooltip
} from 'antd';
import {
  BarChartOutlined,
  SoundOutlined,
  GiftOutlined,
  MessageOutlined,
  TeamOutlined,
  ShareAltOutlined,
  WalletOutlined,
  FileTextOutlined,
  SettingOutlined,
  TrophyOutlined,
  RiseOutlined,
  UsergroupAddOutlined
} from '@ant-design/icons';
import CampaignsTab from '../../components/marketing/CampaignsTab';
import CouponsTab from '../../components/marketing/CouponsTab';
import MessagesTab from '../../components/marketing/MessagesTab';
import SegmentsTab from '../../components/marketing/SegmentsTab';
import ReferralsTab from '../../components/marketing/ReferralsTab';
import BudgetTab from '../../components/marketing/BudgetTab';
import ReportsTab from '../../components/marketing/ReportsTab';

const { Title, Text } = Typography;

interface DashboardData {
  campaignStats: {
    total: number;
    active: number;
    successRate: number;
    totalReach: number;
  };
  couponStats: {
    total: number;
    active: number;
    used: number;
    revenueGenerated: number;
  };
  messageStats: {
    total: number;
    sent: number;
    deliveryRate: number;
    openRate: number;
  };
  recentCampaigns: Array<{
    id: string;
    name: string;
    status: string;
    reach: number;
    conversion: number;
    startDate: string;
  }>;
}

export default function MarketingPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/marketing/dashboard');
        if (!response.ok) throw new Error('خطا در دریافت داده‌ها');
        const data = await response.json();
        setDashboardData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'خطای نامشخص');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const renderDashboard = () => {
    if (loading) return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
    if (error) return <Alert message="خطا" description={error} type="error" showIcon />;
    if (!dashboardData) return <Alert message="داده‌ای یافت نشد" type="info" showIcon />;

    const { campaignStats, couponStats, messageStats, recentCampaigns } = dashboardData;

    return (
      <div>
        {/* آمار کلی */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="کل کمپین‌ها"
                value={campaignStats.total}
                prefix={<SoundOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
              <Text type="secondary">{campaignStats.active} فعال</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="نرخ موفقیت"
                value={campaignStats.successRate}
                suffix="%"
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
              <Progress 
                percent={campaignStats.successRate} 
                showInfo={false} 
                strokeColor="#52c41a"
                size="small"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="کل دسترسی"
                value={campaignStats.totalReach}
                prefix={<UsergroupAddOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
              <Text type="secondary">مخاطب</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="درآمد کوپن‌ها"
                value={couponStats.revenueGenerated}
                prefix={<RiseOutlined />}
                suffix="تومان"
                valueStyle={{ color: '#fa8c16' }}
              />
              <Text type="secondary">{couponStats.used} استفاده شده</Text>
            </Card>
          </Col>
        </Row>

        {/* جزئیات بیشتر */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <Card title="آمار کوپن‌ها" extra={<GiftOutlined />}>
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic title="کل کوپن‌ها" value={couponStats.total} />
                </Col>
                <Col span={12}>
                  <Statistic title="فعال" value={couponStats.active} />
                </Col>
              </Row>
              <Progress 
                percent={(couponStats.used / couponStats.total) * 100} 
                format={() => `${couponStats.used}/${couponStats.total}`}
                style={{ marginTop: 16 }}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="آمار پیام‌ها" extra={<MessageOutlined />}>
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic 
                    title="نرخ تحویل" 
                    value={messageStats.deliveryRate} 
                    suffix="%" 
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col span={12}>
                  <Statistic 
                    title="نرخ بازخوانی" 
                    value={messageStats.openRate} 
                    suffix="%" 
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
              </Row>
              <Text type="secondary">{messageStats.sent} از {messageStats.total} ارسال شده</Text>
            </Card>
          </Col>
        </Row>

        {/* کمپین‌های اخیر */}
        <Card title="کمپین‌های اخیر" extra={<Button type="primary">مشاهده همه</Button>}>
          <Table
            dataSource={recentCampaigns}
            pagination={false}
            rowKey="id"
            columns={[
              {
                title: 'نام کمپین',
                dataIndex: 'name',
                key: 'name',
                render: (text) => <Text strong>{text}</Text>
              },
              {
                title: 'وضعیت',
                dataIndex: 'status',
                key: 'status',
                render: (status) => {
                  const statusMap = {
                    'active': { color: 'green', text: 'فعال' },
                    'paused': { color: 'orange', text: 'متوقف' },
                    'completed': { color: 'blue', text: 'تکمیل شده' },
                    'draft': { color: 'default', text: 'پیش‌نویس' }
                  };
                  const { color, text } = statusMap[status as keyof typeof statusMap] || statusMap.draft;
                  return <Tag color={color}>{text}</Tag>;
                }
              },
              {
                title: 'دسترسی',
                dataIndex: 'reach',
                key: 'reach',
                render: (reach) => reach.toLocaleString('fa-IR')
              },
              {
                title: 'نرخ تبدیل',
                dataIndex: 'conversion',
                key: 'conversion',
                render: (conversion) => (
                  <Tooltip title="نرخ تبدیل مخاطب به مشتری">
                    <Text style={{ color: conversion > 5 ? '#52c41a' : '#fa8c16' }}>
                      {conversion}%
                    </Text>
                  </Tooltip>
                )
              },
              {
                title: 'تاریخ شروع',
                dataIndex: 'startDate',
                key: 'startDate',
                render: (date) => new Date(date).toLocaleDateString('fa-IR')
              }
            ]}
          />
        </Card>
      </div>
    );
  };

  const tabItems = [
    {
      key: 'dashboard',
      label: (
        <span>
          <BarChartOutlined />
          داشبورد
        </span>
      ),
      children: renderDashboard()
    },
    {
      key: 'campaigns',
      label: (
        <span>
          <SoundOutlined />
          کمپین‌ها
        </span>
      ),
      children: <CampaignsTab />
    },
    {
      key: 'coupons',
      label: (
        <span>
          <GiftOutlined />
          کوپن‌ها
        </span>
      ),
  children: <CouponsTab />
    },
    {
      key: 'messages',
      label: (
        <span>
          <MessageOutlined />
          پیام‌ها
        </span>
      ),
  children: <MessagesTab />
    },
    {
      key: 'segments',
      label: (
        <span>
          <TeamOutlined />
          بخش‌بندی
        </span>
      ),
  children: <SegmentsTab />
    },
    {
      key: 'referrals',
      label: (
        <span>
          <ShareAltOutlined />
          ارجاع
        </span>
      ),
  children: <ReferralsTab />
  },
    {
      key: 'budget',
      label: (
        <span>
          <WalletOutlined />
          بودجه
        </span>
      ),
  children: <BudgetTab />
    },
    {
      key: 'reports',
      label: (
        <span>
          <FileTextOutlined />
          گزارشات
        </span>
      ),
  children: <ReportsTab />
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>سیستم بازاریابی</Title>
        <Text type="secondary">
          مدیریت کمپین‌ها، کوپن‌ها، پیام‌ها و تحلیل عملکرد بازاریابی
        </Text>
      </div>

      <Tabs 
        defaultActiveKey="dashboard" 
        items={tabItems}
        type="card"
        size="large"
      />
    </div>
  );
}
