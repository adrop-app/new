import React from 'react'
import { Row, Col, Typography } from 'antd'
import Link from 'next/link'
import { 
  MenuOutlined,
  ShoppingCartOutlined,
  MailOutlined,
  CustomerServiceOutlined,
  FireOutlined,
  GiftOutlined,
  StarOutlined,
  HeartOutlined
} from '@ant-design/icons'

const { Title, Text } = Typography

export function ResponsiveQuickActions() {
  const quickActions = [
    {
      key: 'menu',
      href: '/menu',
      icon: <MenuOutlined />,
      title: 'منو غذا',
      color: '#FF6B35',
      bgColor: 'rgba(255, 107, 53, 0.1)',
    },
    {
      key: 'orders',
      href: '/orders',
      icon: <ShoppingCartOutlined />,
      title: 'سفارشات',
      color: '#34C759',
      bgColor: 'rgba(52, 199, 89, 0.1)',
    },
    {
      key: 'reservation',
      href: '/reservation',
      icon: <MailOutlined />,
      title: 'رزرو میز',
      color: '#007AFF',
      bgColor: 'rgba(0, 122, 255, 0.1)',
    },
    {
      key: 'support',
      href: '/support',
      icon: <CustomerServiceOutlined />,
      title: 'پشتیبانی',
      color: '#8E8E93',
      bgColor: 'rgba(142, 142, 147, 0.1)',
    },
  ]

  return (
    <div className="quick-actions-section">
      <div className="container">
        <Title 
          level={3} 
          style={{ 
            marginBottom: '16px',
            color: 'var(--text-primary)',
            fontWeight: 700,
            textAlign: 'center',
            fontSize: '18px'
          }}
        >
          دسترسی سریع
        </Title>
        
        <div className="quick-actions-grid">
          {quickActions.map((action) => (
            <Link href={action.href} key={action.key} style={{ textDecoration: 'none' }}>
              <div className="quick-action-card touch-friendly">
                <div 
                  className="quick-action-icon"
                  style={{ 
                    background: action.bgColor,
                    color: action.color 
                  }}
                >
                  {action.icon}
                </div>
                <h3 className="quick-action-title">{action.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ResponsiveFeatures() {
  const features = [
    {
      icon: <FireOutlined style={{ color: '#FF6B35' }} />,
      title: 'تحویل سریع',
      description: 'تحویل در کمتر از 30 دقیقه'
    },
    {
      icon: <GiftOutlined style={{ color: '#34C759' }} />,
      title: 'تخفیف‌های ویژه',
      description: 'تخفیف‌های روزانه و هفتگی'
    },
    {
      icon: <StarOutlined style={{ color: '#FFCC02' }} />,
      title: 'کیفیت بالا',
      description: 'غذاهای تازه و با کیفیت'
    },
    {
      icon: <HeartOutlined style={{ color: '#FF3B30' }} />,
      title: 'رضایت مشتری',
      description: 'بیش از 95% رضایت مشتریان'
    },
  ]

  return (
    <div className="features-section" style={{ 
      padding: '24px 16px',
      background: 'var(--surface)',
    }}>
      <div className="container">
        <Title 
          level={3} 
          style={{ 
            marginBottom: '24px',
            color: 'var(--text-primary)',
            fontWeight: 700,
            textAlign: 'center',
            fontSize: '18px'
          }}
        >
          چرا ما را انتخاب کنید؟
        </Title>
        
        <Row gutter={[16, 16]}>
          {features.map((feature, index) => (
            <Col xs={12} sm={12} md={6} key={index}>
              <div style={{
                textAlign: 'center',
                padding: '20px 12px',
                background: 'white',
                borderRadius: '12px',
                border: '1px solid #F0F0F0',
              }}>
                <div style={{
                  fontSize: '28px',
                  marginBottom: '12px',
                }}>
                  {feature.icon}
                </div>
                <Title 
                  level={5} 
                  style={{ 
                    margin: '0 0 8px 0',
                    color: 'var(--text-primary)',
                    fontWeight: 600,
                    fontSize: '14px'
                  }}
                >
                  {feature.title}
                </Title>
                <Text 
                  style={{ 
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.4',
                  }}
                >
                  {feature.description}
                </Text>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  )
}