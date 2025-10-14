'use client';

import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Typography, Row, Col, Tag, Timeline, Space, Empty, Spin } from 'antd';
import { 
  HomeOutlined, 
  ClockCircleOutlined, 
  PhoneOutlined, 
  MailOutlined,
  EnvironmentOutlined,
  StarOutlined,
  UserOutlined
} from '@ant-design/icons';
import { apiGet, API_ENDPOINTS } from '@/lib/api';

const { Title, Paragraph, Text } = Typography;

interface RestaurantInfo {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  email?: string;
  website?: string;
  establishedYear?: number;
  capacity: number;
  cuisine: string[];
  specialties: string[];
  features: string[];
  location?: {
    lat: number;
    lng: number;
  };
}

interface BusinessHours {
  id: string;
  dayOfWeek: string;
  openTime: string;
  closeTime: string;
  isOpen: boolean;
  breaks?: {
    startTime: string;
    endTime: string;
  }[];
}

export default function AboutPage() {
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo | null>(null);
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [infoRes, hoursRes] = await Promise.all([
          apiGet<RestaurantInfo>(API_ENDPOINTS.RESTAURANT_INFO),
          apiGet<BusinessHours[]>(API_ENDPOINTS.BUSINESS_HOURS)
        ]);
        
        setRestaurantInfo(infoRes);
        setBusinessHours(hoursRes || []);
      } catch (error) {
        console.error('Error fetching restaurant data:', error);
        
        // Mock data for demo
        setRestaurantInfo({
          id: '1',
          name: 'رستوران A-DROP',
          description: 'رستورانی با طعم‌های اصیل و کیفیت بالا. ما با افتخار بهترین غذاهای محلی و بین‌المللی را با تازه‌ترین مواد اولیه برای شما آماده می‌کنیم.',
          address: 'تهران، میدان آزادی، خیابان ولیعصر، پلاک ۱۲۳',
          phone: '۰۲۱-۸۸۷۷۶۶۵۵',
          email: 'info@a-drop.com',
          website: 'www.a-drop.com',
          establishedYear: 2018,
          capacity: 80,
          cuisine: ['ایرانی', 'فست فود', 'بین‌المللی'],
          specialties: ['کباب کوبیده', 'جوجه کباب', 'پیتزا مخصوص', 'برگر A-DROP'],
          features: ['پارکینگ', 'WiFi رایگان', 'فضای کودکان', 'سرویس بیرون‌بر', 'پذیرایی مهمان'],
          location: {
            lat: 35.6892,
            lng: 51.3890
          }
        });
        
        setBusinessHours([
          { id: '1', dayOfWeek: 'شنبه', openTime: '10:00', closeTime: '23:00', isOpen: true },
          { id: '2', dayOfWeek: 'یکشنبه', openTime: '10:00', closeTime: '23:00', isOpen: true },
          { id: '3', dayOfWeek: 'دوشنبه', openTime: '10:00', closeTime: '23:00', isOpen: true },
          { id: '4', dayOfWeek: 'سه‌شنبه', openTime: '10:00', closeTime: '23:00', isOpen: true },
          { id: '5', dayOfWeek: 'چهارشنبه', openTime: '10:00', closeTime: '23:00', isOpen: true },
          { id: '6', dayOfWeek: 'پنج‌شنبه', openTime: '10:00', closeTime: '24:00', isOpen: true },
          { id: '7', dayOfWeek: 'جمعه', openTime: '12:00', closeTime: '24:00', isOpen: true }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCurrentDayStatus = () => {
    const today = new Date().getDay(); // 0 = Sunday, 6 = Saturday
    const dayNames = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
    const currentDay = dayNames[today];
    const todayHours = businessHours.find(h => h.dayOfWeek === currentDay);
    
    if (!todayHours || !todayHours.isOpen) {
      return { status: 'closed', text: 'امروز تعطیل' };
    }
    
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    if (currentTime >= todayHours.openTime && currentTime <= todayHours.closeTime) {
      return { status: 'open', text: `باز تا ${todayHours.closeTime}` };
    } else {
      return { status: 'closed', text: `بسته - باز در ${todayHours.openTime}` };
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

  if (!restaurantInfo) {
    return (
      <main className="container mx-auto px-4 py-8">
        <Empty description="اطلاعات رستوران موجود نیست" />
      </main>
    );
  }

  const dayStatus = getCurrentDayStatus();

  return (
    <main className="container mx-auto px-4 py-8 space-y-6">
      {/* عنوان اصلی */}
      <div className="text-center mb-8">
        <Title level={2}>
          <HomeOutlined className="mr-2" />
          درباره {restaurantInfo.name}
        </Title>
        <div className="flex justify-center items-center gap-2 mt-2">
          <Tag color={dayStatus.status === 'open' ? 'green' : 'red'} className="text-lg px-3 py-1">
            <ClockCircleOutlined className="mr-1" />
            {dayStatus.text}
          </Tag>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* اطلاعات اصلی رستوران */}
        <Col xs={24} lg={12}>
          <Card 
            title={
              <div className="flex items-center">
                <HomeOutlined className="mr-2" />
                اطلاعات رستوران
              </div>
            }
            hoverable
          >
            <Space direction="vertical" size="large" className="w-full">
              <Paragraph className="text-gray-700 leading-relaxed">
                {restaurantInfo.description}
              </Paragraph>
              
              <Descriptions column={1} size="small">
                <Descriptions.Item 
                  label={<><EnvironmentOutlined className="mr-1" />آدرس</>}
                >
                  {restaurantInfo.address}
                </Descriptions.Item>
                
                <Descriptions.Item 
                  label={<><PhoneOutlined className="mr-1" />تلفن</>}
                >
                  <a href={`tel:${restaurantInfo.phone}`}>{restaurantInfo.phone}</a>
                </Descriptions.Item>
                
                {restaurantInfo.email && (
                  <Descriptions.Item 
                    label={<><MailOutlined className="mr-1" />ایمیل</>}
                  >
                    <a href={`mailto:${restaurantInfo.email}`}>{restaurantInfo.email}</a>
                  </Descriptions.Item>
                )}
                
                {restaurantInfo.establishedYear && (
                  <Descriptions.Item label="سال تأسیس">
                    {restaurantInfo.establishedYear}
                  </Descriptions.Item>
                )}
                
                <Descriptions.Item 
                  label={<><UserOutlined className="mr-1" />ظرفیت</>}
                >
                  {restaurantInfo.capacity} نفر
                </Descriptions.Item>
              </Descriptions>
            </Space>
          </Card>
        </Col>

        {/* ساعات کاری */}
        <Col xs={24} lg={12}>
          <Card 
            title={
              <div className="flex items-center">
                <ClockCircleOutlined className="mr-2" />
                ساعات کاری
              </div>
            }
            hoverable
          >
            <Timeline
              items={businessHours.map((hours) => ({
                color: hours.isOpen ? 'green' : 'red',
                children: (
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{hours.dayOfWeek}</span>
                    <span className={hours.isOpen ? 'text-green-600' : 'text-red-500'}>
                      {hours.isOpen ? `${hours.openTime} - ${hours.closeTime}` : 'تعطیل'}
                    </span>
                  </div>
                )
              }))}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        {/* نوع غذا */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="flex items-center">
                <StarOutlined className="mr-2" />
                نوع غذا
              </div>
            }
            hoverable
          >
            <Space wrap>
              {restaurantInfo.cuisine.map((cuisine, index) => (
                <Tag key={index} color="blue" className="mb-2">
                  {cuisine}
                </Tag>
              ))}
            </Space>
          </Card>
        </Col>

        {/* غذاهای مخصوص */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="flex items-center">
                <StarOutlined className="mr-2" />
                غذاهای مخصوص
              </div>
            }
            hoverable
          >
            <Space direction="vertical" size="small" className="w-full">
              {restaurantInfo.specialties.map((specialty, index) => (
                <Tag key={index} color="orange" className="mb-2">
                  {specialty}
                </Tag>
              ))}
            </Space>
          </Card>
        </Col>

        {/* امکانات */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="flex items-center">
                <StarOutlined className="mr-2" />
                امکانات
              </div>
            }
            hoverable
          >
            <Space wrap>
              {restaurantInfo.features.map((feature, index) => (
                <Tag key={index} color="green" className="mb-2">
                  {feature}
                </Tag>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      {/* نقشه */}
      {restaurantInfo.location && (
        <Card 
          title={
            <div className="flex items-center">
              <EnvironmentOutlined className="mr-2" />
              موقعیت مکانی
            </div>
          }
          hoverable
        >
          <iframe
            title="موقعیت رستوران"
            style={{ width: '100%', height: '400px', border: 0, borderRadius: '8px' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps?q=${restaurantInfo.location.lat},${restaurantInfo.location.lng}&hl=fa&z=15&output=embed`}
          />
        </Card>
      )}
    </main>
  );
}
