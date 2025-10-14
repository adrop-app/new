import React from 'react';
import { Card, Table, Statistic, Row, Col, Typography, Button } from 'antd';
import { FileTextOutlined, DownloadOutlined, FunnelPlotOutlined, BarChartOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const data = [
  { key: 1, campaign: 'کمپین تابستان', conversions: 120, cost: 15000000, roi: 2.1 },
  { key: 2, campaign: 'جمعه سیاه', conversions: 80, cost: 9000000, roi: 1.7 },
  { key: 3, campaign: 'نوروز', conversions: 60, cost: 4000000, roi: 2.5 },
];

export default function ReportsTab() {
  const totalConversions = data.reduce((sum, d) => sum + d.conversions, 0);
  const totalCost = data.reduce((sum, d) => sum + d.cost, 0);
  const avgROI = data.length > 0 ? (data.reduce((sum, d) => sum + d.roi, 0) / data.length) : 0;

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="کل تبدیل‌ها"
              value={totalConversions}
              prefix={<FunnelPlotOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="کل هزینه"
              value={totalCost.toLocaleString()}
              prefix={<BarChartOutlined />}
              suffix="تومان"
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="میانگین ROI"
              value={avgROI.toFixed(2)}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>
      <Card title="گزارش عملکرد کمپین‌ها" extra={<Button icon={<DownloadOutlined />}>خروجی CSV</Button>}>
        <Table
          dataSource={data}
          columns={[
            { title: 'کمپین', dataIndex: 'campaign', key: 'campaign' },
            { title: 'تبدیل', dataIndex: 'conversions', key: 'conversions' },
            { title: 'هزینه', dataIndex: 'cost', key: 'cost', render: (v: number) => v.toLocaleString() + ' تومان' },
            { title: 'ROI', dataIndex: 'roi', key: 'roi', render: (v: number) => v.toFixed(2) },
          ]}
          rowKey="key"
          pagination={false}
        />
      </Card>
    </div>
  );
}
