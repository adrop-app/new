'use client';

import React, { useEffect, useState } from 'react';
import { Card, Typography, List, Tag, Button, Empty, Spin, Input, message } from 'antd';
import { GiftOutlined, StarOutlined, TrophyOutlined } from '@ant-design/icons';
import { apiGet, API_ENDPOINTS } from '../../lib/api';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

// Interfaces
interface MarketingOffer {
  id: string;
  title: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumAmount?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  category: string;
}

interface MarketingCoupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumAmount?: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export default function CouponsPage() {
  const [offers, setOffers] = useState<MarketingOffer[]>([]);
  const [coupons, setCoupons] = useState<MarketingCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [offersRes, couponsRes] = await Promise.all([
          apiGet<MarketingOffer[]>(API_ENDPOINTS.MARKETING_OFFERS),
          apiGet<MarketingCoupon[]>(API_ENDPOINTS.MARKETING_COUPONS)
        ]);
        
        // Filter only active items
        const activeOffers = (offersRes || []).filter(offer => 
          offer.isActive && new Date(offer.endDate) > new Date()
        );
        const activeCoupons = (couponsRes || []).filter(coupon => 
          coupon.isActive && new Date(coupon.endDate) > new Date() && coupon.usedCount < coupon.usageLimit
        );
        
        setOffers(activeOffers);
        setCoupons(activeCoupons);
      } catch (error) {
        console.error('Error fetching coupons and offers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      message.success(`کد تخفیف ${code} کپی شد`);
    });
  };

  const formatDiscount = (type: string, value: number) => {
    return type === 'PERCENTAGE' ? `${value}%` : `${value.toLocaleString('fa-IR')} تومان`;
  };

  const isExpiringSoon = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  const filteredOffers = offers.filter(offer =>
    offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCoupons = coupons.filter(coupon =>
    coupon.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coupon.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-screen">
          <Spin size="large" />
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 space-y-6">
      {/* عنوان اصلی */}
      <div className="text-center mb-8">
        <Title level={2}>
          <GiftOutlined className="mr-2" />
          کوپن‌ها و پیشنهادات
        </Title>
        <Text type="secondary">از تخفیف‌ها و پیشنهادات ویژه بهره‌مند شوید</Text>
      </div>

      {/* جستجو */}
      <Card>
        <Search
          placeholder="جستجو در کوپن‌ها و پیشنهادات..."
          allowClear
          size="large"
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ maxWidth: 400 }}
        />
      </Card>

      {/* پیشنهادات فعال */}
      <Card 
        title={
          <div className="flex items-center">
            <StarOutlined className="mr-2" />
            پیشنهادات فعال
          </div>
        }
      >
        {filteredOffers.length === 0 ? (
          <Empty description="پیشنهاد فعالی موجود نیست" />
        ) : (
          <List
            dataSource={filteredOffers}
            renderItem={(offer) => (
              <List.Item
                key={offer.id}
              >
                <List.Item.Meta
                  avatar={<StarOutlined style={{ fontSize: '24px', color: '#52c41a' }} />}
                  title={
                    <div className="flex items-center justify-between">
                      <span>{offer.title}</span>
                      <div className="flex items-center space-x-2">
                        <Tag color="green" className="mr-2">
                          {formatDiscount(offer.discountType, offer.discountValue)} تخفیف
                        </Tag>
                        {isExpiringSoon(offer.endDate) && (
                          <Tag color="red">به زودی منقضی می‌شود</Tag>
                        )}
                      </div>
                    </div>
                  }
                  description={
                    <div>
                      <Paragraph className="mb-2">{offer.description}</Paragraph>
                      {offer.minimumAmount && (
                        <Text type="secondary" className="text-sm">
                          حداقل خرید: {offer.minimumAmount.toLocaleString('fa-IR')} تومان
                        </Text>
                      )}
                      <br />
                      <Text type="secondary" className="text-sm">
                        تا {new Date(offer.endDate).toLocaleDateString('fa-IR')} معتبر است
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* کوپن‌های تخفیف */}
      <Card 
        title={
          <div className="flex items-center">
            <GiftOutlined className="mr-2" />
            کوپن‌های تخفیف
          </div>
        }
      >
        {filteredCoupons.length === 0 ? (
          <Empty description="کوپن فعالی موجود نیست" />
        ) : (
          <List
            dataSource={filteredCoupons}
            renderItem={(coupon) => (
              <List.Item
                key={coupon.id}
                actions={[
                  <Button
                    type="primary"
                    icon={<TrophyOutlined />}
                    onClick={() => copyToClipboard(coupon.code)}
                    size="small"
                  >
                    کپی کد
                  </Button>
                ]}
              >
                <List.Item.Meta
                  avatar={<GiftOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                  title={
                    <div className="flex items-center justify-between">
                      <span>{coupon.title}</span>
                      <div className="flex items-center space-x-2">
                        <Tag color="blue" className="mr-2 font-mono text-lg">
                          {coupon.code}
                        </Tag>
                        <Tag color="green">
                          {formatDiscount(coupon.discountType, coupon.discountValue)} تخفیف
                        </Tag>
                        {isExpiringSoon(coupon.endDate) && (
                          <Tag color="red">به زودی منقضی می‌شود</Tag>
                        )}
                      </div>
                    </div>
                  }
                  description={
                    <div>
                      <Paragraph className="mb-2">{coupon.description}</Paragraph>
                      {coupon.minimumAmount && (
                        <Text type="secondary" className="text-sm">
                          حداقل خرید: {coupon.minimumAmount.toLocaleString('fa-IR')} تومان
                        </Text>
                      )}
                      <br />
                      <Text type="secondary" className="text-sm">
                        باقی‌مانده: {(coupon.usageLimit - coupon.usedCount).toLocaleString('fa-IR')} استفاده | 
                        تا {new Date(coupon.endDate).toLocaleDateString('fa-IR')} معتبر است
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* راهنمای استفاده */}
      <Card title="راهنمای استفاده از کوپن‌ها">
        <List size="small">
          <List.Item>
            <List.Item.Meta
              avatar={<GiftOutlined />}
              title="نحوه استفاده از کوپن"
              description="کد کوپن را در صفحه تکمیل سفارش وارد کنید"
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              avatar={<StarOutlined />}
              title="پیشنهادات خودکار"
              description="پیشنهادات فعال به صورت خودکار در صفحه پرداخت اعمال می‌شوند"
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              avatar={<TrophyOutlined />}
              title="کپی کردن کد"
              description="با کلیک روی دکمه 'کپی کد' می‌توانید کد را کپی کنید"
            />
          </List.Item>
        </List>
      </Card>
    </main>
  );
}