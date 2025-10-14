import React from 'react';
import { Card, Table, Statistic, Row, Col, Progress, Typography } from 'antd';
import { WalletOutlined, BarChartOutlined, RiseOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const data = [
  { key: 1, campaign: 'کمپین تابستان', channel: 'SMS', allocated: 20000000, spent: 15000000 },
  { key: 2, campaign: 'جمعه سیاه', channel: 'EMAIL', allocated: 10000000, spent: 9000000 },
  { key: 3, campaign: 'نوروز', channel: 'PUSH', allocated: 5000000, spent: 4000000 },
];

export default function BudgetTab() {
  const totalBudget = data.reduce((sum, d) => sum + d.allocated, 0);
  const totalSpent = data.reduce((sum, d) => sum + d.spent, 0);
  const percentSpent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="کل بودجه تخصیص یافته"
              value={totalBudget.toLocaleString()}
              prefix={<WalletOutlined />}
              suffix="تومان"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="کل هزینه شده"
              value={totalSpent.toLocaleString()}
              prefix={<RiseOutlined />}
              suffix="تومان"
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="درصد مصرف"
              value={percentSpent.toFixed(1)}
              suffix="%"
              prefix={<BarChartOutlined />}
              valueStyle={{ color: percentSpent > 80 ? '#ff4d4f' : '#52c41a' }}
            />
            <Progress percent={percentSpent} showInfo={false} strokeColor={percentSpent > 80 ? '#ff4d4f' : '#52c41a'} />
          </Card>
        </Col>
      </Row>
      <Card title="جزئیات بودجه کمپین‌ها">
        <Table
          dataSource={data}
          columns={[
            { title: 'کمپین', dataIndex: 'campaign', key: 'campaign' },
            { title: 'کانال', dataIndex: 'channel', key: 'channel' },
            { title: 'بودجه تخصیص یافته', dataIndex: 'allocated', key: 'allocated', render: (v: number) => v.toLocaleString() + ' تومان' },
            { title: 'هزینه شده', dataIndex: 'spent', key: 'spent', render: (v: number) => v.toLocaleString() + ' تومان' },
            { title: 'درصد مصرف', key: 'percent', render: (_, r) => ((r.spent / r.allocated) * 100).toFixed(1) + '%' },
          ]}
          rowKey="key"
          pagination={false}
        />
      </Card>
    </div>
  );
}
