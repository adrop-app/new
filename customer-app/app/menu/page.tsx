"use client"

import React, { useMemo, useState, useEffect } from 'react'
import { Row, Col, Segmented, Space, Skeleton, Empty, Input, Card, Typography, Divider, Alert } from 'antd'
import { FireOutlined, TrophyOutlined, GiftOutlined } from '@ant-design/icons'
import ProductCard from '@/components/common/ProductCard'
import { useMenuItems } from '@/lib/useMenuItems'
// Using relative import to avoid potential path alias resolution issue during build
import { useCategories } from '../../lib/useCategories'
import { useCart } from '../../stores/cart'
import { apiGet } from '@/lib/api'

const { Title } = Typography

interface PopularItem {
  id: string
  name: string
  price: number
  description?: string
  images?: string
  discountPrice?: number
  orderCount: number
  rating: number
}

export default function MenuPage() {
  const [cat, setCat] = useState<string | undefined>(undefined)
  const [q, setQ] = useState('')
  const [popularItems, setPopularItems] = useState<PopularItem[]>([])
  const [loadingPopular, setLoadingPopular] = useState(true)
  const { data, loading, error, isOffline } = useMenuItems({ categoryId: cat, search: q })
  const { data: cats } = useCategories()
  const { add } = useCart()

  const segmentedOptions = useMemo(() => {
    const base: Array<{ label: string; value: string | null }> = [{ label: 'همه', value: null }]
    return base.concat((cats || []).map(c => ({ label: c.name, value: c.id })))
  }, [cats])

  useEffect(() => {
    fetchPopularItems()
  }, [])

  const fetchPopularItems = async () => {
    try {
      setLoadingPopular(true)
      const response = await apiGet('/api/analytics/popular-items?limit=6') as { items: PopularItem[] }
      setPopularItems(response.items || [])
    } catch (error) {
      console.error('Error fetching popular items:', error)
      // Set fallback data for popular items
      setPopularItems([])
    } finally {
      setLoadingPopular(false)
    }
  }

  return (
    <main>
      <Space direction="vertical" size={20} style={{ width: '100%' }}>
        {/* Popular Items Section */}
        {(!q && !cat) && (
          <Card style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <FireOutlined style={{ color: '#ff4d4f', fontSize: '20px' }} />
              <Title level={4} style={{ margin: 0 }}>
                محبوب‌ترین آیتم‌ها
              </Title>
            </div>
            
            {loadingPopular ? (
              <Row gutter={[12, 12]}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Col key={i} xs={12} md={8} lg={4}>
                    <Skeleton active />
                  </Col>
                ))}
              </Row>
            ) : popularItems.length > 0 ? (
              <div 
                className="menu-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: window.innerWidth < 480 ? 'repeat(1, 1fr)' : 
                                      window.innerWidth < 768 ? 'repeat(2, 1fr)' : 
                                      'repeat(3, 1fr)',
                  gap: window.innerWidth < 768 ? '8px' : '12px'
                }}
              >
                {popularItems.slice(0, 6).map((item) => {
                  let image: string | undefined
                  if (item.images) {
                    try {
                      const arr = JSON.parse(item.images)
                      if (Array.isArray(arr) && arr[0]) image = String(arr[0])
                    } catch {
                      image = item.images || undefined
                    }
                  }
                  const price = item.discountPrice ?? item.price
                  return (
                    <div key={item.id} style={{ position: 'relative' }}>
                      <ProductCard
                        item={{
                          id: item.id,
                          name: item.name,
                          price,
                          description: item.description,
                          image
                        }}
                        onAdd={(id) => {
                          add({ 
                            id, 
                            name: item.name, 
                            price, 
                            image: image || '',
                            menuItem: {
                              ...item,
                              categoryId: (item as any).categoryId || '',
                              isAvailable: (item as any).isAvailable ?? true
                            }
                          })
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        background: '#ff4d4f',
                        color: 'white',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px',
                        zIndex: 1
                      }}>
                        <TrophyOutlined />
                        {item.orderCount}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : null}
          </Card>
        )}

        <Divider />

        {/* Search and Filters */}
        <Input.Search placeholder="جستجوی آیتم..." allowClear onSearch={setQ} onChange={e => setQ(e.target.value)} />
        <Segmented
          options={segmentedOptions as any}
          onChange={(v) => setCat((v as string | null) || undefined)}
        />

        {/* Offline Mode Alert */}
        {isOffline && (
          <Alert
            message="حالت آفلاین"
            description="شما در حال مشاهده منوی کش شده هستید. برخی آیتم‌ها ممکن است به‌روز نباشند."
            type="warning"
            icon={<GiftOutlined />}
            showIcon
            closable
          />
        )}

        {/* Network Error Alert */}
        {error && !isOffline && (
          <Alert
            message="خطا در بارگیری منو"
            description={error}
            type="error"
            showIcon
            closable
          />
        )}

        {/* Menu Items */}
        {loading ? (
          <div 
            className="menu-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: window.innerWidth < 480 ? 'repeat(1, 1fr)' : 
                                  window.innerWidth < 768 ? 'repeat(2, 1fr)' : 
                                  'repeat(3, 1fr)',
              gap: window.innerWidth < 768 ? '8px' : '12px'
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} active />
            ))}
          </div>
        ) : data.length ? (
          <div 
            className="menu-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: window.innerWidth < 480 ? 'repeat(1, 1fr)' : 
                                  window.innerWidth < 768 ? 'repeat(2, 1fr)' : 
                                  'repeat(3, 1fr)',
              gap: window.innerWidth < 768 ? '8px' : '12px'
            }}
          >
            {data.map((it) => {
              let image: string | undefined
              if (it.images) {
                try {
                  const arr = JSON.parse(it.images)
                  if (Array.isArray(arr) && arr[0]) image = String(arr[0])
                } catch {
                  image = it.images || undefined
                }
              }
              const price = (it as any).discountPrice ?? it.price
              return (
                <ProductCard
                  key={it.id}
                  item={{ id: it.id, name: it.name, price, description: it.description ?? undefined, image }}
                  onAdd={(id) => {
                    add({ 
                      id, 
                      name: it.name, 
                      price, 
                      image: image || '',
                      menuItem: {
                        ...it,
                        categoryId: (it as any).categoryId || '',
                        isAvailable: (it as any).isAvailable ?? true
                      }
                    })
                  }}
                />
              )
            })}
          </div>
        ) : (
          <Empty description="محصولی یافت نشد" />
        )}
      </Space>
    </main>
  )
}
