'use client'

import { useState, useEffect } from 'react'
import { Card, Button, Typography, Carousel, Empty, Skeleton } from 'antd'
import { FireOutlined, GiftOutlined } from '@ant-design/icons'
import { apiGet, API_ENDPOINTS, MarketingBanner, OFFLINE } from '@/lib/api'

const { Title, Text } = Typography

interface BannerDisplay {
  id: string
  title: string
  subtitle: string
  image?: string
  backgroundColor: string
  textColor: string
  buttonText: string
  buttonUrl: string
}

export default function MarketingBanners() {
  const [banners, setBanners] = useState<BannerDisplay[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMarketingContent()
  }, [])

  const fetchMarketingContent = async () => {
    // If offline mode is enabled, skip network and use fallback content
    if (OFFLINE) {
      setBanners([
        {
          id: 'offline-1',
          title: '🔥 پیشنهاد ویژه امروز',
          subtitle: 'غذای رایگان با هر سفارش بالای ۱۰۰ هزار تومان',
          image: '',
          backgroundColor: '#ff6b35',
          textColor: '#ffffff',
          buttonText: 'سفارش دهید',
          buttonUrl: '/menu'
        }
      ])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      
      const bannersResponse = await apiGet<MarketingBanner[]>(API_ENDPOINTS.MARKETING_BANNERS)
      if (bannersResponse && Array.isArray(bannersResponse)) {
        const activeBanners = bannersResponse.filter(banner => banner.isActive)
        const formattedBanners = activeBanners.map(banner => ({
          id: banner.id,
          title: banner.title,
          subtitle: banner.description || '',
          image: banner.image || '',
          backgroundColor: '#ff6b35',
          textColor: '#ffffff',
          buttonText: 'مشاهده',
          buttonUrl: banner.link || '/menu'
        }))
        setBanners(formattedBanners)
      }
    } catch (error: any) {
      // Suppress noisy logs when backend is offline
      const msg = String(error?.message || '')
      if (!msg.startsWith('OFFLINE')) {
        console.error('Error fetching marketing content:', error)
      }
      // Set fallback content
      setBanners([
        {
          id: '1',
          title: '🔥 پیشنهاد ویژه امروز',
          subtitle: 'غذای رایگان با هر سفارش بالای ۱۰۰ هزار تومان',
          image: '',
          backgroundColor: '#ff6b35',
          textColor: '#ffffff',
          buttonText: 'سفارش دهید',
          buttonUrl: '/menu'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton.Button active style={{ width: '100%', height: 120 }} />
        <Skeleton.Button active style={{ width: '100%', height: 80 }} />
      </div>
    )
  }

  if (banners.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* Main Marketing Banners Carousel */}
      {banners.length > 0 && (
        <Carousel autoplay dots={{ className: 'custom-dots' }}>
          {banners.map((banner) => (
            <div key={banner.id}>
              <Card
                className="marketing-banner"
                style={{
                  background: `linear-gradient(135deg, ${banner.backgroundColor} 0%, #ff8c42 100%)`,
                  color: banner.textColor,
                  borderRadius: '12px',
                  border: 'none'
                }}
                styles={{ body: { padding: '20px' } }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Title 
                      level={4} 
                      style={{ color: banner.textColor, marginBottom: 8 }}
                      className="mb-2"
                    >
                      <FireOutlined className="ml-2" />
                      {banner.title}
                    </Title>
                    <Text style={{ color: banner.textColor, opacity: 0.9 }}>
                      {banner.subtitle}
                    </Text>
                    <div className="mt-4">
                      <Button 
                        type="primary" 
                        size="small"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.2)',
                          borderColor: 'rgba(255, 255, 255, 0.3)',
                          color: banner.textColor
                        }}
                        href={banner.buttonUrl}
                      >
                        {banner.buttonText}
                      </Button>
                    </div>
                  </div>
                  {banner.image && (
                    <div className="flex-shrink-0 ml-4">
                      <img 
                        src={banner.image} 
                        alt={banner.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </div>
              </Card>
            </div>
          ))}
        </Carousel>
      )}

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card 
          size="small"
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => window.location.href = '/menu?category=offers'}
        >
          <div className="text-center">
            <GiftOutlined className="text-2xl text-orange-500 mb-2" />
            <div className="text-sm font-medium">پیشنهادات ویژه</div>
            <div className="text-xs text-gray-500">تا ۵۰٪ تخفیف</div>
          </div>
        </Card>
        
        <Card 
          size="small"
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => window.location.href = '/loyalty'}
        >
          <div className="text-center">
            <FireOutlined className="text-2xl text-red-500 mb-2" />
            <div className="text-sm font-medium">امتیازات وفاداری</div>
            <div className="text-xs text-gray-500">جمع‌آوری امتیاز</div>
          </div>
        </Card>
      </div>
    </div>
  )
}
