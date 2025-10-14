'use client';

import React, { useState, useEffect } from 'react';
import { Tag, Button, Tooltip, Space } from 'antd';
import { GiftOutlined, DeleteOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import OfflineManager from '../../lib/offline-manager';

interface OfflineIndicatorProps {
  size?: 'small' | 'default';
  showControls?: boolean;
}

export default function OfflineIndicator({ size = 'small', showControls = false }: OfflineIndicatorProps) {
  const [isOffline, setIsOffline] = useState(false);
  const [offlineReason, setOfflineReason] = useState<string | undefined>();
  const [cacheInfo, setCacheInfo] = useState<{
    menuCached: boolean;
    menuCacheDate?: Date;
    cacheSize: number;
  }>({ menuCached: false, cacheSize: 0 });

  useEffect(() => {
    // Check initial status
    const status = OfflineManager.getOfflineStatus();
    setIsOffline(status.offline);
    setOfflineReason(status.reason);
    
    // Get cache info
    const cache = OfflineManager.getCacheInfo();
    setCacheInfo(cache);

    // Listen for changes
    const unsubscribe = OfflineManager.onOfflineModeChange((offline) => {
      setIsOffline(offline);
      const newStatus = OfflineManager.getOfflineStatus();
      setOfflineReason(newStatus.reason);
      
      // Update cache info
      const newCache = OfflineManager.getCacheInfo();
      setCacheInfo(newCache);
    });

    return unsubscribe;
  }, []);

  const handleToggleOffline = () => {
    if (isOffline && offlineReason === 'manual') {
      OfflineManager.disableOfflineMode();
    } else {
      OfflineManager.enableOfflineMode();
    }
  };

  const handleClearCache = () => {
    OfflineManager.clearCache();
    const newCache = OfflineManager.getCacheInfo();
    setCacheInfo(newCache);
  };

  const getStatusText = () => {
    if (!isOffline) {
      return 'آنلاین';
    }
    
    switch (offlineReason) {
      case 'manual':
        return 'آفلاین (دستی)';
      case 'network':
        return 'آفلاین (شبکه)';
      default:
        return 'آفلاین';
    }
  };

  const getTooltipContent = () => {
    if (!isOffline) {
      return (
        <div>
          <div>✅ اتصال برقرار است</div>
          {cacheInfo.menuCached && (
            <div>📦 منو کش شده: {cacheInfo.cacheSize} KB</div>
          )}
        </div>
      );
    }
    
    return (
      <div>
        <div>⚠️ حالت آفلاین</div>
        <div>دلیل: {offlineReason === 'manual' ? 'فعال‌سازی دستی' : 'عدم اتصال به شبکه'}</div>
        {cacheInfo.menuCached ? (
          <div>✅ منو کش شده موجود ({cacheInfo.cacheSize} KB)</div>
        ) : (
          <div>❌ کش موجود نیست</div>
        )}
        {cacheInfo.menuCacheDate && (
          <div>📅 آخرین بروزرسانی: {cacheInfo.menuCacheDate.toLocaleString('fa-IR')}</div>
        )}
      </div>
    );
  };

  if (!showControls) {
    return (
      <Tooltip title={getTooltipContent()} placement="bottom">
        <Tag 
          color={isOffline ? 'orange' : 'green'} 
          icon={isOffline ? <ExclamationCircleOutlined /> : <CheckCircleOutlined />}
          style={{ cursor: 'help' }}
        >
          {getStatusText()}
        </Tag>
      </Tooltip>
    );
  }

  return (
    <Space size="small">
      <Tooltip title={getTooltipContent()} placement="bottom">
        <Tag 
          color={isOffline ? 'orange' : 'green'} 
          icon={isOffline ? <ExclamationCircleOutlined /> : <CheckCircleOutlined />}
          style={{ cursor: 'help' }}
        >
          {getStatusText()}
        </Tag>
      </Tooltip>
      
      {offlineReason === 'manual' && (
        <Button
          size="small"
          type="link"
          onClick={handleToggleOffline}
          style={{ padding: 0 }}
        >
          فعال‌سازی آنلاین
        </Button>
      )}
      
      {!isOffline && (
        <Button
          size="small"
          type="link"
          onClick={handleToggleOffline}
          style={{ padding: 0 }}
        >
          تست آفلاین
        </Button>
      )}
      
      {cacheInfo.menuCached && (
        <Tooltip title="پاک کردن کش">
          <Button
            size="small"
            type="text"
            icon={<DeleteOutlined />}
            onClick={handleClearCache}
            style={{ padding: 0 }}
          />
        </Tooltip>
      )}
    </Space>
  );
}