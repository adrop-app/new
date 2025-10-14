"use client"

import React, { useState } from 'react'
import { Card, Typography, Button, Badge } from 'antd'
import { 
  ShoppingCartOutlined, 
  HeartOutlined, 
  StarOutlined,
  FireOutlined,
  PlusOutlined
} from '@ant-design/icons'
import { getImageUrl } from '@/lib/api'
import Image from 'next/image'
import '../../styles/modern-design.css'

const { Text } = Typography

type Product = {
  id: string
  name: string
  description?: string
  price: number
  image?: string
  originalPrice?: number
  rating?: number
  isPopular?: boolean
  isNew?: boolean
  discount?: number
}

export default function ProductCard({ 
  item, 
  onAdd 
}: { 
  item: Product; 
  onAdd?: (id: string) => void 
}) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const imageUrl = getImageUrl(item.image)

  // Badge rendering (e.g. new, popular, discount)
  function renderBadge() {
    if (item.isNew) {
      return (
        <span style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: '#00b894',
          color: '#fff',
          fontSize: 12,
          fontWeight: 700,
          borderRadius: 8,
          padding: '2px 10px',
          zIndex: 2
        }}>جدید</span>
      )
    }
    if (item.isPopular) {
      return (
        <span style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: '#ff9800',
          color: '#fff',
          fontSize: 12,
          fontWeight: 700,
          borderRadius: 8,
          padding: '2px 10px',
          zIndex: 2
        }}>محبوب</span>
      )
    }
    if (item.discount && item.discount > 0) {
      return (
        <span style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: '#ff4d4f',
          color: '#fff',
          fontSize: 12,
          fontWeight: 700,
          borderRadius: 8,
          padding: '2px 10px',
          zIndex: 2
        }}>{item.discount}% تخفیف</span>
      )
    }
    return null
  }
  
  const handleAddToCart = async () => {
    setIsLoading(true)
    try {
      if (onAdd) onAdd(item.id)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="premium-food-card"
      style={{
        background: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        border: '1px solid #f0f0f0',
        transition: 'box-shadow 0.3s cubic-bezier(0.4,0,0.2,1)',
        cursor: 'pointer',
        width: 320,
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        margin: '0 auto',
        height: 'auto',
        minHeight: 0
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', width: '100%', height: 180, background: '#f8f9fa' }}>
        {imageUrl ? (
          <Image
            alt={item.name}
            src={imageUrl}
            fill
            priority
            style={{ objectFit: 'cover', borderTopLeftRadius: 20, borderTopRightRadius: 20, transition: 'transform 0.3s' }}
            sizes="(max-width: 768px) 100vw, 320px"
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, color: '#d9d9d9' }}>🍽️</div>
        )}
        {renderBadge()}
        <button
          onClick={e => { e.stopPropagation(); setIsFavorite(!isFavorite) }}
          style={{
            position: 'absolute', top: 14, left: 14, background: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', color: isFavorite ? '#ff4757' : '#666', transition: 'all 0.2s'
          }}
        >
          <HeartOutlined style={{ fontSize: 16 }} />
        </button>
        {item.rating && (
          <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '4px 10px', borderRadius: 14, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            <StarOutlined style={{ color: '#ffd700', fontSize: 14 }} />
            {item.rating.toFixed(1)}
          </div>
        )}
      </div>
      {/* Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '14px 14px 12px 14px', gap: 6 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Text style={{ fontSize: 18, fontWeight: 700, color: '#222', marginBottom: 0, fontFamily: 'inherit', lineHeight: 1.25 }}>{item.name}</Text>
          {item.description && (
            <Text style={{ fontSize: 13, color: '#666', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 28 }}>{item.description}</Text>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          {/* Price */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <Text style={{ fontSize: 18, fontWeight: 800, color: '#00b894', fontFamily: 'inherit' }}>{item.price.toLocaleString('fa-IR')}</Text>
              <Text style={{ fontSize: 13, color: '#888', fontWeight: 500 }}>تومان</Text>
            </div>
            {item.originalPrice && item.originalPrice > item.price && (
              <Text delete style={{ fontSize: 12, color: '#bbb', fontWeight: 500 }}>{item.originalPrice.toLocaleString('fa-IR')} تومان</Text>
            )}
          </div>
          {/* Add to Cart Button */}
          <Button
            type="primary"
            loading={isLoading}
            icon={<PlusOutlined />}
            onClick={handleAddToCart}
            size="large"
            style={{
              borderRadius: 10,
              fontWeight: 600,
              height: 38,
              minWidth: 38,
              paddingInline: 12,
              background: 'linear-gradient(135deg, #00d4aa 0%, #00b894 100%)',
              border: 'none',
              boxShadow: '0 2px 8px rgba(0, 180, 148, 0.13)',
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 5
            }}
          >
            افزودن
          </Button>
        </div>
      </div>
    </div>
  )
}
