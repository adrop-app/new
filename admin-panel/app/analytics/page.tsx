'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Card, Row, Col, Statistic, Select, Button, Typography, DatePicker, Tabs, Table, Progress, Alert, Spin } from 'antd'
import { message } from 'antd'
import { RiseOutlined, ShoppingCartOutlined, UserOutlined, DollarOutlined, ReloadOutlined, ExportOutlined, BarChartOutlined, PieChartOutlined, LineChartOutlined, FallOutlined } from '@ant-design/icons'
import { Line, Column, Pie, Area, DualAxes } from '@ant-design/plots'
import dayjs, { Dayjs } from 'dayjs'
import { useAnalyticsStore } from '@/stores/analytics-store'

const { Text } = Typography
const { RangePicker } = DatePicker

type Period = 'daily' | 'weekly' | 'monthly'

type Range = [Dayjs, Dayjs]

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<Range>([dayjs().subtract(7, 'day'), dayjs()])
  const [period, setPeriod] = useState<Period>('daily')
  const [activeTab, setActiveTab] = useState('overview')
  const [chartType, setChartType] = useState<'line' | 'area' | 'column'>('line')
  const [exporting, setExporting] = useState(false)
  const [prevSales, setPrevSales] = useState<any[]>([])
  const [prevLoading, setPrevLoading] = useState(false)

  const {
    salesData,
    revenueData,
    orderStats,
    customerStats,
    popularItems,
    loading,
    error,
    fetchSalesData,
    fetchRevenueData,
    fetchOrderStats,
    fetchCustomerStats,
    fetchPopularItems,
    clearError
  } = useAnalyticsStore()

  const startDate = useMemo(() => dateRange[0].format('YYYY-MM-DD'), [dateRange])
  const endDate = useMemo(() => dateRange[1].format('YYYY-MM-DD'), [dateRange])

  useEffect(() => { refreshData() }, [startDate, endDate, period])
  useEffect(() => { if (error) { message.error(error); clearError() } }, [error])
  useEffect(() => { fetchPreviousPeriodSales() }, [startDate, endDate, period])

  function refreshData() {
    fetchSalesData(startDate, endDate, period)
    fetchRevenueData(startDate, endDate, period)
    fetchOrderStats(startDate, endDate)
    fetchCustomerStats(startDate, endDate)
    fetchPopularItems(startDate, endDate)
  }

  function handleDateChange(dates: Range | null) {
    if (dates && dates.length === 2) setDateRange([dayjs(dates[0]), dayjs(dates[1])])
  }

  async function fetchPreviousPeriodSales() {
    try {
      setPrevLoading(true)
      const start = dayjs(startDate)
      const end = dayjs(endDate)
      const days = end.diff(start, 'day') + 1
      const prevEnd = start.subtract(1, 'day').format('YYYY-MM-DD')
      const prevStart = start.subtract(days, 'day').format('YYYY-MM-DD')
      const res = await fetch(`/api/analytics?type=sales&startDate=${prevStart}&endDate=${prevEnd}&period=${period}`)
      if (!res.ok) throw new Error('خطا در دریافت داده دوره قبل')
      const json = await res.json()
      setPrevSales(json.data || [])
    } catch (e) {
      // silent; comparison will just show current series if prev empty
      setPrevSales([])
    } finally {
      setPrevLoading(false)
    }
  }

  async function exportData() {
    setExporting(true)
    try {
      const res = await fetch(`/api/analytics/export?startDate=${startDate}&endDate=${endDate}&period=${period}`)
      if (!res.ok) throw new Error('خطا در دریافت گزارش')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-${startDate}-${endDate}.xlsx`
      document.body.appendChild(a)
      a.click()
      URL.revokeObjectURL(url)
      a.remove()
      message.success('گزارش با موفقیت دانلود شد')
    } catch (e) {
      message.error('خطا در دانلود گزارش')
    } finally {
      setExporting(false)
    }
  }

  const getGrowthColor = (g: number) => (g > 0 ? '#52c41a' : g < 0 ? '#ff4d4f' : '#faad14')
  const getGrowthIcon = (g: number) => (g > 0 ? <RiseOutlined style={{ color: '#52c41a' }} /> : g < 0 ? <FallOutlined style={{ color: '#ff4d4f' }} /> : null)

  const salesConfig = {
    data: salesData,
    xField: 'date',
    yField: 'amount',
    smooth: true,
    color: '#1677ff',
    point: { size: 3 }
  }
  const ordersConfig = {
    data: revenueData,
    xField: 'date',
    yField: 'orders',
    columnWidthRatio: 0.6,
    color: '#52c41a'
  }
  const revenueAreaConfig = {
    data: revenueData,
    xField: 'date',
    yField: 'revenue',
    smooth: true,
    color: '#722ed1'
  }
  const popularPieConfig = {
    data: popularItems,
    angleField: 'count',
    colorField: 'name',
    radius: 0.8,
  label: false as any,
  interactions: [{ type: 'element-active' }],
  }

  const comparisonConfig = useMemo(() => {
    const current = (salesData || []).map((d: any) => ({ date: d.date, current: d.amount }))
    const previous = (prevSales || []).map((d: any) => ({ date: d.date, previous: d.amount }))
    return {
      data: [current, previous],
      xField: 'date',
      yField: ['current', 'previous'] as any,
      geometryOptions: [
        { geometry: 'line', color: '#1677ff' },
        { geometry: 'line', color: '#faad14' }
      ]
    }
  }, [salesData, prevSales])

  return (
    <div className="p-4">
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <RangePicker value={dateRange as any} onChange={handleDateChange as any} allowClear={false} />
          <Select value={period} onChange={setPeriod as any} style={{ width: 140 }} options={[{ value: 'daily', label: 'روزانه' }, { value: 'weekly', label: 'هفتگی' }, { value: 'monthly', label: 'ماهانه' }]} />
          <Button icon={<ReloadOutlined />} onClick={refreshData} loading={loading}>بروزرسانی</Button>
          <Button type="primary" icon={<ExportOutlined />} onClick={exportData} loading={exporting}>خروجی Excel</Button>
        </div>
      </Card>

      {error && (
        <Alert message="خطا در دریافت داده‌ها" description={error} type="error" showIcon closable onClose={clearError} style={{ marginBottom: 16 }} />
      )}

      <Spin spinning={loading}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          type="card"
          items={[
            {
              key: 'overview',
              label: <span><BarChartOutlined /> نمای کلی</span>,
              children: (
                <>
                  <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic title="کل فروش" value={orderStats?.totalRevenue || 0} suffix="تومان" prefix={<DollarOutlined style={{ color: '#52c41a' }} />} valueStyle={{ color: '#52c41a' }} />
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                          {getGrowthIcon(orderStats?.revenueGrowth || 0)}
                          <Text style={{ marginInlineStart: 6, color: getGrowthColor(orderStats?.revenueGrowth || 0) }}>{(orderStats?.revenueGrowth || 0) > 0 ? '+' : ''}{orderStats?.revenueGrowth?.toFixed(1)}%</Text>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic title="تعداد سفارشات" value={orderStats?.totalOrders || 0} prefix={<ShoppingCartOutlined style={{ color: '#1677ff' }} />} valueStyle={{ color: '#1677ff' }} />
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                          {getGrowthIcon(orderStats?.ordersGrowth || 0)}
                          <Text style={{ marginInlineStart: 6, color: getGrowthColor(orderStats?.ordersGrowth || 0) }}>{(orderStats?.ordersGrowth || 0) > 0 ? '+' : ''}{orderStats?.ordersGrowth?.toFixed(1)}%</Text>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic title="مشتریان جدید" value={customerStats?.newCustomers || 0} prefix={<UserOutlined style={{ color: '#faad14' }} />} valueStyle={{ color: '#faad14' }} />
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                          {getGrowthIcon(customerStats?.customerGrowth || 0)}
                          <Text style={{ marginInlineStart: 6, color: getGrowthColor(customerStats?.customerGrowth || 0) }}>{(customerStats?.customerGrowth || 0) > 0 ? '+' : ''}{customerStats?.customerGrowth?.toFixed(1)}%</Text>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic title="میانگین سفارش" value={orderStats?.averageOrderValue || 0} suffix="تومان" prefix={<RiseOutlined style={{ color: '#722ed1' }} />} valueStyle={{ color: '#722ed1' }} />
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                          {getGrowthIcon(orderStats?.avgOrderGrowth || 0)}
                          <Text style={{ marginInlineStart: 6, color: getGrowthColor(orderStats?.avgOrderGrowth || 0) }}>{(orderStats?.avgOrderGrowth || 0) > 0 ? '+' : ''}{orderStats?.avgOrderGrowth?.toFixed(1)}%</Text>
                        </div>
                      </Card>
                    </Col>
                  </Row>

                  <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col xs={24} lg={12}>
                      <Card title="روند فروش" extra={<Select value={chartType} onChange={setChartType as any} size="small" style={{ width: 120 }} options={[{ value: 'line', label: 'خط' }, { value: 'area', label: 'منطقه' }, { value: 'column', label: 'ستون' }]} /> }>
                        {chartType === 'line' && <Line {...salesConfig} height={300} />}
                        {chartType === 'area' && <Area {...salesConfig} height={300} />}
                        {chartType === 'column' && <Column {...{ ...salesConfig, xField: 'date', yField: 'amount' }} height={300} />}
                      </Card>
                    </Col>
                    <Col xs={24} lg={12}>
                      <Card title="تعداد سفارشات">
                        <Column {...ordersConfig} height={300} />
                      </Card>
                    </Col>
                  </Row>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      <Card title="درآمد کل">
                        <Area {...revenueAreaConfig} height={300} />
                      </Card>
                    </Col>
                    <Col xs={24} lg={12}>
                      <Card title="محبوب‌ترین غذاها">
                        <Pie {...popularPieConfig} height={300} />
                      </Card>
                    </Col>
                  </Row>
                </>
              )
            },
            {
              key: 'detailed',
              label: <span><PieChartOutlined /> آمار تفصیلی</span>,
              children: (
                <>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={8}>
                      <Card title="آمار مشتریان">
                        <div style={{ padding: '8px 0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>کل مشتریان:</Text>
                            <Text strong>{customerStats?.totalCustomers?.toLocaleString?.() || 0}</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>مشتریان فعال:</Text>
                            <Text strong>{customerStats?.activeCustomers?.toLocaleString?.() || 0}</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>نرخ بازگشت:</Text>
                            <Text strong>{(customerStats?.returnRate || 0).toFixed(1)}%</Text>
                          </div>
                          <Progress percent={customerStats?.returnRate || 0} strokeColor="#52c41a" />
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} lg={8}>
                      <Card title="آمار سفارشات">
                        <div style={{ padding: '8px 0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>سفارشات تکمیل شده:</Text>
                            <Text strong>{orderStats?.completedOrders?.toLocaleString?.() || 0}</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>سفارشات لغو شده:</Text>
                            <Text strong style={{ color: '#ff4d4f' }}>{orderStats?.cancelledOrders?.toLocaleString?.() || 0}</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>نرخ موفقیت:</Text>
                            <Text strong style={{ color: '#52c41a' }}>{(orderStats?.successRate || 0).toFixed(1)}%</Text>
                          </div>
                          <Progress percent={orderStats?.successRate || 0} strokeColor="#1677ff" />
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} lg={8}>
                      <Card title="آمار مالی">
                        <div style={{ padding: '8px 0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>درآمد خالص:</Text>
                            <Text strong style={{ color: '#52c41a' }}>{orderStats?.netRevenue?.toLocaleString?.() || 0} تومان</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>کل تخفیفات:</Text>
                            <Text strong style={{ color: '#faad14' }}>{orderStats?.totalDiscounts?.toLocaleString?.() || 0} تومان</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text>کل مالیات:</Text>
                            <Text strong>{orderStats?.totalTax?.toLocaleString?.() || 0} تومان</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text>حاشیه سود:</Text>
                            <Text strong>{(orderStats?.profitMargin || 0).toFixed(1)}%</Text>
                          </div>
                          <Progress percent={orderStats?.profitMargin || 0} strokeColor="#722ed1" />
                        </div>
                      </Card>
                    </Col>
                  </Row>

                  <Card title="جدول محصولات محبوب" style={{ marginTop: 16 }}>
                    <Table
                      dataSource={popularItems}
                      rowKey={(r: any) => r.name}
                      pagination={false}
                      columns={[
                        { title: 'نام محصول', dataIndex: 'name', key: 'name' },
                        { title: 'تعداد سفارش', dataIndex: 'count', key: 'count', render: (v: number) => v?.toLocaleString?.() ?? v },
                        { title: 'درصد', dataIndex: 'percentage', key: 'percentage', render: (v: number) => `${(v || 0).toFixed(1)}%` },
                        { title: 'محبوبیت', key: 'pop', render: (_: any, r: any) => <Progress percent={r.percentage} size="small" strokeColor="#1677ff" /> }
                      ]}
                    />
                  </Card>
                </>
              )
            },
            {
              key: 'comparison',
              label: <span><LineChartOutlined /> مقایسه دوره‌ای</span>,
              children: (
                <Card title="مقایسه فروش (دوره فعلی vs دوره قبل)">
                  <DualAxes {...comparisonConfig as any} height={360} />
                </Card>
              )
            }
          ]}
        />
      </Spin>
    </div>
  )
}
