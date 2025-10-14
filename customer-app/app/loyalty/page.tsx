'use client';

import React, { useEffect, useState } from 'react';
import { Card, Typography, Progress, List, Button, Tag, Empty, Spin } from 'antd';
import { TrophyOutlined, GiftOutlined, StarOutlined } from '@ant-design/icons';
import { apiGet, API_ENDPOINTS } from '../../lib/api';

const { Title, Text } = Typography;

// Interfaces
interface LoyaltyProfile {
  id: string;
  customerId: string;
  points: number;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  totalSpent: number;
  totalOrders: number;
  joinDate: string;
}

interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  pointsRequired: number;
  category: string;
  isActive: boolean;
  expiryDate?: string;
}

export default function LoyaltyPage() {
  const [profile, setProfile] = useState<LoyaltyProfile | null>(null);
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoyaltyData = async () => {
      try {
        setLoading(true);
        const [profileRes, rewardsRes] = await Promise.all([
          apiGet<LoyaltyProfile>(API_ENDPOINTS.LOYALTY_PROFILE),
          apiGet<LoyaltyReward[]>(API_ENDPOINTS.LOYALTY_REWARDS)
        ]);
        setProfile(profileRes);
        setRewards(rewardsRes || []);
      } catch (error) {
        console.error('Error fetching loyalty data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLoyaltyData();
  }, []);

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'BRONZE': return '#CD7F32';
      case 'SILVER': return '#C0C0C0';
      case 'GOLD': return '#FFD700';
      case 'PLATINUM': return '#E5E4E2';
      default: return '#CD7F32';
    }
  };

  const getTierIcon = (tier: string) => {
    return <TrophyOutlined style={{ color: getTierColor(tier) }} />;
  };

  const getNextTierThreshold = (tier: string): number => {
    switch (tier) {
      case 'BRONZE': return 1000;
      case 'SILVER': return 2500;
      case 'GOLD': return 5000;
      case 'PLATINUM': return 10000;
      default: return 1000;
    }
  };

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-screen">
          <Spin size="large" />
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="container mx-auto px-4 py-8">
        <Card>
          <Empty description="برنامه وفاداری برای شما فعال نیست" />
        </Card>
      </main>
    );
  }

  const nextTierThreshold = getNextTierThreshold(profile.tier);
  const progressPercent = Math.min((profile.points / nextTierThreshold) * 100, 100);

  return (
    <main className="container mx-auto px-4 py-8 space-y-6">
      {/* عنوان اصلی */}
      <div className="text-center mb-8">
        <Title level={2}>
          <TrophyOutlined className="mr-2" />
          برنامه وفاداری
        </Title>
        <Text type="secondary">امتیاز جمع آوری کنید و از پاداش های ویژه بهره مند شوید</Text>
      </div>

      {/* کارت پروفایل وفاداری */}
      <Card 
        title={
          <div className="flex items-center">
            {getTierIcon(profile.tier)}
            <span className="mr-2">پروفایل وفاداری شما</span>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* امتیاز فعلی */}
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {profile.points.toLocaleString('fa-IR')}
            </div>
            <Text type="secondary">امتیاز فعلی</Text>
          </div>

          {/* سطح فعلی */}
          <div className="text-center">
            <Tag 
              color={getTierColor(profile.tier)} 
              className="text-lg font-bold py-2 px-4"
            >
              {profile.tier}
            </Tag>
            <br />
            <Text type="secondary" className="mt-2 block">سطح فعلی</Text>
          </div>

          {/* کل خرید */}
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {profile.totalSpent.toLocaleString('fa-IR')} تومان
            </div>
            <Text type="secondary">کل خرید</Text>
          </div>
        </div>
      </Card>

      {/* پیشرفت تا سطح بعدی */}
      {profile.tier !== 'PLATINUM' && (
        <Card title={
          <div className="flex items-center">
            <StarOutlined className="mr-2" />
            پیشرفت تا سطح بعدی
          </div>
        }>
          <div className="mb-4">
            <Progress
              percent={progressPercent}
              strokeColor={getTierColor(profile.tier)}
              format={(percent) => `${Math.round(percent!)}%`}
            />
          </div>
          <div className="flex justify-between text-sm">
            <Text>امتیاز فعلی: {profile.points.toLocaleString('fa-IR')}</Text>
            <Text>هدف: {nextTierThreshold.toLocaleString('fa-IR')}</Text>
          </div>
          <div className="mt-2">
            <Text type="secondary">
              برای رسیدن به سطح بعدی {(nextTierThreshold - profile.points).toLocaleString('fa-IR')} امتیاز نیاز دارید
            </Text>
          </div>
        </Card>
      )}

      {/* پاداش های موجود */}
      <Card 
        title={
          <div className="flex items-center">
            <GiftOutlined className="mr-2" />
            پاداش های موجود
          </div>
        }
      >
        {rewards.length === 0 ? (
          <Empty description="پاداشی موجود نیست" />
        ) : (
          <List
            dataSource={rewards}
            renderItem={(reward) => {
              const canRedeem = profile.points >= reward.pointsRequired;
              return (
                <List.Item
                  key={reward.id}
                  actions={[
                    <Button
                      type={canRedeem ? 'primary' : 'default'}
                      disabled={!canRedeem}
                      size="small"
                    >
                      {canRedeem ? 'دریافت پاداش' : 'امتیاز ناکافی'}
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<GiftOutlined style={{ fontSize: '24px', color: canRedeem ? '#52c41a' : '#d9d9d9' }} />}
                    title={
                      <div className="flex items-center">
                        <span className="mr-2">{reward.title}</span>
                        <Tag color={canRedeem ? 'green' : 'red'}>
                          {reward.pointsRequired.toLocaleString('fa-IR')} امتیاز
                        </Tag>
                      </div>
                    }
                    description={reward.description}
                  />
                </List.Item>
              );
            }}
          />
        )}
      </Card>

      {/* قوانین امتیازدهی */}
      <Card title="قوانین کسب امتیاز">
        <List size="small">
          <List.Item>
            <List.Item.Meta
              avatar={<StarOutlined />}
              title="هر 1000 تومان خرید = 1 امتیاز"
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              avatar={<TrophyOutlined />}
              title="سفارش اول = 50 امتیاز اضافی"
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              avatar={<GiftOutlined />}
              title="معرفی دوست = 100 امتیاز"
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              avatar={<StarOutlined />}
              title="امتیازات 365 روز اعتبار دارند"
            />
          </List.Item>
        </List>
      </Card>

      {/* سطوح وفاداری */}
      <Card title="سطوح وفاداری">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'].map((tier) => (
            <div 
              key={tier}
              className={`text-center p-4 border rounded-lg ${
                profile.tier === tier ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <div className="text-2xl mb-2">
                {getTierIcon(tier)}
              </div>
              <div className="font-bold mb-1">{tier}</div>
              <div className="text-sm text-gray-600">
                {tier === 'BRONZE' && '0 - 999 امتیاز'}
                {tier === 'SILVER' && '1000 - 2499 امتیاز'}
                {tier === 'GOLD' && '2500 - 4999 امتیاز'}
                {tier === 'PLATINUM' && '5000+ امتیاز'}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
}
