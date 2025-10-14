// ===============================================
// 🤖 Smart Customer Management Page
// ===============================================

'use client';

import React from 'react';
import { Card } from 'antd';
import SmartCustomerDashboard from '@/components/customers/SmartCustomerDashboard';

export default function SmartCustomerPage() {
  return (
    <div style={{ padding: '24px', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <SmartCustomerDashboard />
    </div>
  );
}