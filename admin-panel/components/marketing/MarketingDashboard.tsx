import React from 'react'
import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const MarketingDashboard: React.FC = () => {
  return (
    <Card>
      <Title level={4}>داشبورد بازاریابی</Title>
      <Paragraph>
        در حال توسعه... نمودارها و آمار تفصیلی به زودی اضافه خواهد شد.
      </Paragraph>
    </Card>
  )
}

export default MarketingDashboard
