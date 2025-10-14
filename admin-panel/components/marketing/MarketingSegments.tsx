import React from 'react'
import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const MarketingSegments: React.FC = () => {
  return (
    <Card>
      <Title level={4}>بخش‌بندی مشتریان</Title>
      <Paragraph>
        تعریف و مدیریت بخش‌های مختلف مشتریان بر اساس رفتار، خرید و ویژگی‌ها. این بخش به زودی تکمیل خواهد شد.
      </Paragraph>
    </Card>
  )
}

export default MarketingSegments
