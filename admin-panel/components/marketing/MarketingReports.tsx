import React from 'react'
import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const MarketingReports: React.FC = () => {
  return (
    <Card>
      <Title level={4}>گزارش‌ها و آنالیز</Title>
      <Paragraph>
        گزارش‌های تفصیلی عملکرد کمپین‌ها، نرخ تبدیل و بازگشت سرمایه. این بخش به زودی تکمیل خواهد شد.
      </Paragraph>
    </Card>
  )
}

export default MarketingReports
