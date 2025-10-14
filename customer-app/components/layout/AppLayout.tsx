"use client"

import React from 'react'
import { Layout, Grid, ConfigProvider } from 'antd'
import AppHeader from './AppHeader'
import { useBranding } from '@/components/branding/BrandingContext'

const { Content, Footer } = Layout

// Modern App Theme Configuration
const modernTheme = {
  token: {
    // Primary Colors
    colorPrimary: '#FF6B35',
    colorSuccess: '#34C759',
    colorWarning: '#FFCC02',
    colorError: '#FF3B30',
    colorInfo: '#007AFF',
    
    // Font Family
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "IRANSans", "Roboto", sans-serif',
    
    // Border Radius
    borderRadius: 12,
    borderRadiusLG: 16,
    borderRadiusSM: 8,
    
    // Spacing
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    paddingXS: 8,
    
    // Box Shadow
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    boxShadowSecondary: '0 4px 12px rgba(0, 0, 0, 0.15)',
    
    // Layout
    colorBgLayout: '#F8F9FA',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    
    // Text
    colorText: '#1C1C1E',
    colorTextSecondary: '#8E8E93',
    colorTextTertiary: '#C7C7CC',
    
    // Control Heights
    controlHeight: 44,
    controlHeightLG: 48,
    controlHeightSM: 36,
    
    // Motion
    motionDurationFast: '0.1s',
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.3s',
    motionEaseInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  components: {
    Layout: {
      bodyBg: '#F8F9FA',
      headerBg: 'rgba(255, 255, 255, 0.95)',
      headerHeight: 64,
      headerPadding: '0 24px',
      footerBg: 'rgba(255, 255, 255, 0.95)',
    },
    Card: {
      borderRadiusLG: 16,
      paddingLG: 20,
      boxShadowTertiary: '0 1px 3px rgba(0, 0, 0, 0.1)',
    },
    Button: {
      borderRadius: 12,
      fontWeight: 600,
      controlHeight: 44,
      paddingContentHorizontal: 20,
      paddingContentHorizontalLG: 24,
      paddingContentHorizontalSM: 16,
    },
    Input: {
      borderRadius: 12,
      controlHeight: 44,
      paddingInline: 16,
    },
    Select: {
      borderRadius: 12,
      controlHeight: 44,
    },
    Modal: {
      borderRadiusLG: 20,
      paddingLG: 24,
    },
    Menu: {
      borderRadius: 12,
      itemBorderRadius: 8,
      itemPadding: '12px 16px',
    },
  },
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const screens = Grid.useBreakpoint()
  const { branding } = useBranding()

  return (
    <ConfigProvider theme={modernTheme} direction="rtl">
      <Layout style={{ 
        minHeight: '100dvh', 
        background: 'var(--bg-secondary)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "IRANSans", "Roboto", sans-serif'
      }}>
        {/* Modern Header with Glass Effect */}
        <div style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backdropFilter: 'blur(20px)',
          background: 'rgba(255, 255, 255, 0.95)',
          borderBottom: '1px solid var(--secondary-100)',
        }}>
          <AppHeader />
        </div>

        {/* Content Area with Modern Spacing */}
        <Content style={{ 
          paddingTop: screens.xs ? 'var(--space-3)' : screens.sm ? 'var(--space-4)' : screens.md ? 'var(--space-5)' : 'var(--space-6)',
          paddingBottom: 'var(--space-6)',
          background: 'var(--bg-secondary)',
          minHeight: 'calc(100vh - 64px)'
        }}>
          <div className="app-shell">
            {/* Content with Animation */}
            <div className="animate-fade-in">
              {children}
            </div>
          </div>
        </Content>

        {/* Desktop Footer */}
        {screens.md && (
          <Footer style={{ 
            textAlign: 'center',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid var(--secondary-100)',
            padding: 'var(--space-4)',
            color: 'var(--text-secondary)',
            fontSize: '14px',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 'var(--space-2)',
            }}>
              <span>© {new Date().getFullYear()}</span>
              <span style={{ 
                color: 'var(--primary-500)', 
                fontWeight: 600 
              }}>
                {branding.name || 'A-DROP'}
              </span>
              <span>- تمامی حقوق محفوظ است</span>
            </div>
          </Footer>
        )}
      </Layout>
    </ConfigProvider>
  )
}
