import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Statistic, 
  DatePicker, 
  Select, 
  Button,
  Table,
  Progress,
  Tag,
  Divider,
  Space
} from 'antd';
import { 
  DownloadOutlined,
  BarChartOutlined,
  TrophyOutlined,
  GiftOutlined,
  UserOutlined,
  RiseOutlined,
  FileExcelOutlined 
} from '@ant-design/icons';
import ACalendar from '@/components/common/A-Calendar/A-Calendar';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface ReportData {
  memberStats: {
    totalMembers: number;
    newMembersThisMonth: number;
    activeMembersThisMonth: number;
    memberGrowthRate: number;
  };
  pointsStats: {
    totalPointsIssued: number;
    totalPointsRedeemed: number;
    pointsIssuedThisMonth: number;
    pointsRedeemedThisMonth: number;
  };
  tierDistribution: Array<{
    tierName: string;
    memberCount: number;
    percentage: number;
    color: string;
  }>;
  topRewards: Array<{
    id: string;
    title: string;
    redemptionCount: number;
    pointsSpent: number;
  }>;
  memberActivity: Array<{
    customerId: string;
    customerName: string;
    tierName: string;
    currentPoints: number;
    totalEarned: number;
    totalSpent: number;
    lastActivity: string;
  }>;
}

const LoyaltyReports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [selectedTier, setSelectedTier] = useState<string>('all');

  useEffect(() => {
    fetchReportData();
  }, [dateRange, selectedTier]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateRange) {
        params.append('startDate', dateRange[0]);
        params.append('endDate', dateRange[1]);
      }
      if (selectedTier !== 'all') {
        params.append('tierId', selectedTier);
      }

      const response = await fetch(`/api/loyalty/reports?${params}`);
      const result = await response.json();
      
      if (result.success) {
        setReportData(result.data);
      }
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      const params = new URLSearchParams();
      if (dateRange) {
        params.append('startDate', dateRange[0]);
        params.append('endDate', dateRange[1]);
      }
      if (selectedTier !== 'all') {
        params.append('tierId', selectedTier);
      }
      params.append('format', 'excel');

      const response = await fetch(`/api/loyalty/reports/export?${params}`);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `loyalty-report-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const memberActivityColumns = [
    {
      title: 'عضو',
      key: 'member',
      render: (_: any, record: any) => (
        <div>
          <div className="font-medium">{record.customerName}</div>
          <Tag color={record.tierColor}>{record.tierName}</Tag>
        </div>
      ),
    },
    {
      title: 'امتیاز فعلی',
      dataIndex: 'currentPoints',
      key: 'currentPoints',
      render: (points: number) => (
        <span className="font-medium text-blue-600">
          {points.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'کل کسب شده',
      dataIndex: 'totalEarned',
      key: 'totalEarned',
      render: (points: number) => (
        <span className="text-green-600">
          {points.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'کل مصرف شده',
      dataIndex: 'totalSpent',
      key: 'totalSpent',
      render: (points: number) => (
        <span className="text-red-600">
          {points.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'آخرین فعالیت',
      dataIndex: 'lastActivity',
      key: 'lastActivity',
      render: (date: string) => (
        <span className="text-gray-500">
          {date ? new Date(date).toLocaleDateString('fa-IR') : 'ندارد'}
        </span>
      ),
    },
  ];

  const topRewardsColumns = [
    {
      title: 'جایزه',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'تعداد مصرف',
      dataIndex: 'redemptionCount',
      key: 'redemptionCount',
      render: (count: number) => (
        <span className="font-medium">{count.toLocaleString()}</span>
      ),
    },
    {
      title: 'امتیاز مصرف شده',
      dataIndex: 'pointsSpent',
      key: 'pointsSpent',
      render: (points: number) => (
        <span className="text-red-600">{points.toLocaleString()}</span>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">گزارشات و آنالیز</h2>
            <p className="text-gray-600">
              تحلیل عملکرد باشگاه مشتریان و رفتار اعضا
            </p>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<FileExcelOutlined />}
              onClick={exportToExcel}
            >
              خروجی Excel
            </Button>
          </Space>
        </div>

        <div className="mb-6">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <RangePicker
                placeholder={['از تاریخ', 'تا تاریخ']}
                style={{ width: '100%' }}
                onChange={(dates) => {
                  if (dates) {
                    setDateRange([
                      dates[0]?.toISOString() || '',
                      dates[1]?.toISOString() || ''
                    ]);
                  } else {
                    setDateRange(null);
                  }
                }}
              />
            </Col>
            <Col xs={24} md={8}>
              <Select
                placeholder="انتخاب سطح"
                style={{ width: '100%' }}
                value={selectedTier}
                onChange={setSelectedTier}
              >
                <Option value="all">همه سطوح</Option>
                <Option value="bronze">برنز</Option>
                <Option value="silver">نقره‌ای</Option>
                <Option value="gold">طلایی</Option>
                <Option value="vip">VIP</Option>
              </Select>
            </Col>
            <Col xs={24} md={4}>
              <Button
                type="primary"
                icon={<BarChartOutlined />}
                onClick={fetchReportData}
                loading={loading}
                block
              >
                بروزرسانی
              </Button>
            </Col>
          </Row>
        </div>

        {reportData && (
          <>
            {/* آمار کلی */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={12} lg={6}>
                <Card size="small">
                  <Statistic
                    title="کل اعضا"
                    value={reportData.memberStats.totalMembers}
                    prefix={<UserOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card size="small">
                  <Statistic
                    title="اعضای جدید (ماه جاری)"
                    value={reportData.memberStats.newMembersThisMonth}
                    prefix={<RiseOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card size="small">
                  <Statistic
                    title="کل امتیازات صادر شده"
                    value={reportData.pointsStats.totalPointsIssued}
                    prefix={<TrophyOutlined />}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card size="small">
                  <Statistic
                    title="کل امتیازات مصرف شده"
                    value={reportData.pointsStats.totalPointsRedeemed}
                    prefix={<GiftOutlined />}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]} className="mb-6">
              {/* توزیع سطوح */}
              <Col xs={24} lg={12}>
                <Card title="توزیع اعضا بر اساس سطح" size="small">
                  <div className="space-y-3">
                    {reportData.tierDistribution.map((tier, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div 
                            className="w-4 h-4 rounded-full mr-3"
                            style={{ backgroundColor: tier.color }}
                          />
                          <span>{tier.tierName}</span>
                        </div>
                        <div className="text-left flex-1 mx-4">
                          <Progress 
                            percent={tier.percentage} 
                            size="small" 
                            showInfo={false}
                          />
                        </div>
                        <div className="text-right min-w-[80px]">
                          <div className="font-bold">{tier.memberCount} نفر</div>
                          <div className="text-xs text-gray-500">{tier.percentage}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>

              {/* محبوب‌ترین جوایز */}
              <Col xs={24} lg={12}>
                <Card title="محبوب‌ترین جوایز" size="small">
                  <Table
                    columns={topRewardsColumns}
                    dataSource={reportData.topRewards}
                    rowKey="id"
                    pagination={false}
                    size="small"
                  />
                </Card>
              </Col>
            </Row>

            {/* فعالیت اعضا */}
            <Card title="فعالیت اعضا" size="small">
              <Table
                columns={memberActivityColumns}
                dataSource={reportData.memberActivity}
                rowKey="customerId"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => 
                    `${range[0]}-${range[1]} از ${total} عضو`,
                }}
                loading={loading}
              />
            </Card>
          </>
        )}
      </Card>
    </div>
  );
};

export default LoyaltyReports;
