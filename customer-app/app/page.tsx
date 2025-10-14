"use client"
import React from 'react'
import Link from 'next/link'
import { Button, Typography } from 'antd'
import Hero from '@/components/home/Hero'
import { ResponsiveQuickActions, ResponsiveFeatures } from '@/components/ResponsiveComponents'
import CustomerAIChat from '@/components/chat/CustomerAIChat'
import '../styles/modern-design.css'
import SearchBar from '@/components/home/SearchBar'
import CategoryChips from '@/components/home/CategoryChips'
import Offers from '@/components/home/Offers'
import MarketingBanners from '@/components/marketing/MarketingBanners'

const { Title, Text } = Typography

export default function HomePage() {
  return (
    <div className="modern-layout main-content">
      {/* Hero Section */}
      <div className="animate-fade-in">
        <Hero />
      </div>

      {/* Marketing Banners */}
      <div style={{ margin: 'var(--space-4) 0' }}>
        <MarketingBanners />
      </div>

      {/* Search Section */}
      <div style={{ 
        padding: '0 var(--space-4)',
        marginBottom: 'var(--space-6)'
      }}>
        <SearchBar />
      </div>

      {/* Categories */}
      <div style={{ 
        padding: '0 var(--space-4)',
        marginBottom: 'var(--space-6)'
      }}>
        <CategoryChips />
      </div>

      {/* Special Offers */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <Offers />
      </div>

      {/* Quick Actions Grid - Responsive */}
      <ResponsiveQuickActions />

      {/* Features Section - Responsive */}
      <ResponsiveFeatures />

      {/* Call to Action */}
      <div style={{ 
        padding: 'var(--space-8) var(--space-4)',
        background: 'linear-gradient(135deg, var(--primary-500) 0%, #F7931E 100%)',
        color: 'white',
        textAlign: 'center' as const,
        marginTop: 'var(--space-8)'
      }}>
        <div className="container">
          <Title 
            level={2} 
            style={{ 
              color: 'white',
              marginBottom: 'var(--space-4)',
              fontWeight: 700
            }}
          >
            همین حالا سفارش دهید!
          </Title>
          <Text 
            style={{ 
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.9)',
              marginBottom: 'var(--space-6)',
              display: 'block'
            }}
          >
            بهترین غذاهای محل را تجربه کنید
          </Text>
          <Link href="/menu">
            <Button 
              size="large"
              style={{
                background: 'white',
                color: 'var(--primary-500)',
                border: 'none',
                borderRadius: 'var(--radius-lg)',
                fontWeight: 600,
                height: '48px',
                paddingLeft: '32px',
                paddingRight: '32px'
              }}
            >
              مشاهده منو
            </Button>
          </Link>
        </div>
      </div>

      {/* دستیار هوشمند AI */}
      <CustomerAIChat 
        position="bottom-right"
        theme="light"
        primaryColor="#0F172A"
      />
    </div>
  )
}