'use client';

import { Modal, Input, Button, Typography, Card, App, Space } from 'antd';
import { SearchOutlined, AimOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Text } = Typography;

interface MapModalProps {
  visible: boolean;
  onClose: () => void;
  onLocationSelect: (location: { lat: number; lng: number; address?: string }) => void;
  initialLocation?: { lat: number; lng: number } | null;
}

export default function MapModal({ visible, onClose, onLocationSelect, initialLocation }: MapModalProps) {
  const { message } = App.useApp();
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(initialLocation || null);
  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [address, setAddress] = useState('');

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const currentLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setSelectedLocation(currentLocation);
          reverseGeocode(currentLocation.lat, currentLocation.lng);
          setLoading(false);
          message.success('موقعیت فعلی شما دریافت شد');
        },
        (error) => {
          setLoading(false);
          message.error('دسترسی به موقعیت مکانی امکان‌پذیر نیست');
        }
      );
    } else {
      message.error('مرورگر شما از GPS پشتیبانی نمی‌کند');
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=fa`
      );
      const data = await response.json();
      if (data.display_name) {
        setAddress(data.display_name);
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
  };

  const searchLocation = async () => {
    if (!searchValue.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchValue)}&accept-language=fa&countrycodes=ir&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const location = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
        setSelectedLocation(location);
        setAddress(data[0].display_name);
        message.success('موقعیت پیدا شد');
      } else {
        message.error('آدرس مورد نظر پیدا نشد');
      }
    } catch (error) {
      message.error('خطا در جستجوی آدرس');
    }
    setLoading(false);
  };

  const handleConfirm = () => {
    if (selectedLocation) {
      onLocationSelect({ ...selectedLocation, address });
      onClose();
    } else {
      message.warning('لطفاً یک موقعیت انتخاب کنید');
    }
  };

  return (
    <Modal
      title="انتخاب موقعیت رستوران"
      open={visible}
      onCancel={onClose}
      width={700}
      footer={[
        <Button key="cancel" onClick={onClose}>
          انصراف
        </Button>,
        <Button key="confirm" type="primary" onClick={handleConfirm} disabled={!selectedLocation}>
          تأیید موقعیت
        </Button>
      ]}
      styles={{ body: { padding: '20px' } }}
    >
      <div style={{ marginBottom: 16 }}>
        <Space.Compact style={{ width: '100%', marginBottom: 12 }}>
          <Input
            placeholder="جستجوی آدرس (مثال: تهران، میدان آزادی)"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onPressEnter={searchLocation}
            style={{ flex: 1 }}
          />
          <Button 
            type="primary" 
            icon={<SearchOutlined />} 
            onClick={searchLocation}
            loading={loading}
          >
            جستجو
          </Button>
        </Space.Compact>
        
        <Button 
          icon={<AimOutlined />} 
          onClick={getCurrentLocation}
          loading={loading}
          style={{ marginBottom: 12 }}
        >
          استفاده از موقعیت فعلی
        </Button>
      </div>

      <div style={{ 
        height: 300, 
        width: '100%', 
        marginBottom: 16, 
        border: '1px solid #d9d9d9', 
        borderRadius: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">سیستم انتخاب موقعیت</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            جستجوی آدرس یا استفاده از GPS
          </Text>
        </div>
      </div>

      {selectedLocation && (
        <Card size="small" title="موقعیت انتخاب شده" style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 8 }}>
            <Text strong>مختصات: </Text>
            <Text code>{selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}</Text>
          </div>
          {address && (
            <div>
              <Text strong>آدرس: </Text>
              <Text>{address}</Text>
            </div>
          )}
        </Card>
      )}
    </Modal>
  );
}
