import React from 'react'
import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const MarketingMessages: React.FC = () => {
  return (
    <Card>
      <Title level={4}>پیام‌رسانی</Title>
      <Paragraph>
        مدیریت پیام‌های SMS، ایمیل و پوش نوتیفیکیشن. این بخش به زودی تکمیل خواهد شد.
      </Paragraph>
    </Card>
  )
}

export default MarketingMessages
