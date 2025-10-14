import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Space, 
  Tag, 
  Modal, 
  Form, 
  Input, 
  Select, 
  InputNumber, 
  Switch,
  App,
  Popconfirm,
  Progress,
  Row,
  Col,
  Statistic,
  Dropdown,
  Tooltip,
  Radio,
  Badge
} from 'antd';
import type { MenuProps } from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  CopyOutlined, 
  GiftOutlined, 
  PercentageOutlined,
  FilterOutlined,
  DownloadOutlined,
  ReloadOutlined,
  MoreOutlined,
  SearchOutlined,
  CalendarOutlined
} from '@ant-design/icons';

import FormCalendar from '@/components/common/A-Calendar/FormCalendar';

const { TextArea } = Input;

interface Coupon {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING';
  value: number;
  minOrder?: number;
  maxDiscount?: number;
  usageLimit?: number;
  userUsageLimit: number;
  usedCount: number;
  validFrom?: string;
  validTo?: string;
  active: boolean;
  categories: string;
  products: string;
  excludeProducts: string;
  createdAt: string;
  updatedAt: string;
}

export default function CouponsTab() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const [formInitialValues, setFormInitialValues] = useState<any>({
    active: true,
    userUsageLimit: 1,
    validFrom: '',
    validTo: ''
  });
  const [formVersion, setFormVersion] = useState(0);

  useEffect(() => {
    fetchCoupons();
  }, [searchText, statusFilter, typeFilter]);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      let url = '/api/marketing/coupons?';
      
      // اضافه کردن پارامترهای فیلتر
      const params = new URLSearchParams();
      if (searchText) params.append('search', searchText);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      
      const response = await fetch(url + params.toString());
      if (!response.ok) throw new Error('خطا در دریافت کوپن‌ها');
      const data = await response.json();
      setCoupons(data.coupons || data || []);
    } catch (error) {
      message.error('خطا در دریافت کوپن‌ها');
      console.error('Coupon fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  // بارگذاری مجدد هنگام تغییر فیلترها (Handled in the effect above)

  const handleSubmit = async (values: any) => {
    try {
      const method = editingCoupon ? 'PUT' : 'POST';
      const url = editingCoupon 
        ? `/api/marketing/coupons/${editingCoupon.id}`
        : '/api/marketing/coupons';
      // Map custom calendar fields to API expectation
      const payload = {
        ...values,
        validDates: [values.validFrom || null, values.validTo || null]
      };
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.success === false) {
        const errMsg = result?.error || 'خطا در ذخیره کوپن';
        if (result?.suggestion) {
          message.error(`${errMsg} — ${result.suggestion}`);
        } else {
          message.error(errMsg);
        }
        return;
      }
      
      await fetchCoupons();
      setModalVisible(false);
      setEditingCoupon(null);
      form.resetFields();
      message.success(editingCoupon ? 'کوپن ویرایش شد' : 'کوپن ایجاد شد');
    } catch (error) {
      message.error('خطا در ذخیره کوپن');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/coupons/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('خطا در حذف کوپن');
      
      await fetchCoupons();
      message.success('کوپن حذف شد');
    } catch (error) {
      message.error('خطا در حذف کوپن');
    }
  };

  const openModal = (coupon?: Coupon) => {
    setEditingCoupon(coupon || null);
    if (coupon) {
  const normalizeDate = (d?: string) => (d && d !== 'Invalid date' ? d.substring(0, 10) : '');
      setFormInitialValues({
        ...coupon,
        validFrom: normalizeDate(coupon.validFrom),
        validTo: normalizeDate(coupon.validTo)
      });
      // Ensure fields populate immediately for controlled inputs
      form.setFieldsValue({
        ...coupon,
        validFrom: normalizeDate(coupon.validFrom),
        validTo: normalizeDate(coupon.validTo)
      });
    } else {
      setFormInitialValues({ active: true, userUsageLimit: 1, validFrom: '', validTo: '' });
      form.resetFields();
    }
    setFormVersion(v => v + 1);
    setModalVisible(true);
  };

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    form.setFieldValue('code', result);
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    message.success('کد کوپن کپی شد');
  };

  const toggleCouponStatus = async (coupon: Coupon) => {
    try {
      const response = await fetch(`/api/marketing/coupons/${coupon.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !coupon.active })
      });
      
      if (!response.ok) throw new Error('خطا در تغییر وضعیت');
      
      await fetchCoupons();
      message.success(`کوپن با موفقیت ${!coupon.active ? 'فعال' : 'غیرفعال'} شد`);
    } catch (error) {
      message.error('خطا در تغییر وضعیت کوپن');
    }
  };

  const duplicateCoupon = (coupon: Coupon) => {
    const duplicatedCoupon = {
      ...coupon,
      code: coupon.code + '_COPY',
      name: coupon.name + ' (کپی)',
      usedCount: 0
    };
    
  const normalizeDate = (d?: string) => (d && d !== 'Invalid date' ? d.substring(0, 10) : '');
    setFormInitialValues({
      ...duplicatedCoupon,
      validFrom: normalizeDate(coupon.validFrom),
      validTo: normalizeDate(coupon.validTo)
    });
    setFormVersion(v => v + 1);
    setEditingCoupon(null);
    setModalVisible(true);
  };

  const viewCouponAnalytics = (coupon: Coupon) => {
    // این قسمت می‌تواند یک مودال آمار مفصل نشان دهد
    Modal.info({
      title: `آمار کوپن: ${coupon.name}`,
      width: 600,
      content: (
        <div style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Statistic title="کل استفاده" value={coupon.usedCount} />
            </Col>
            <Col span={12}>
              <Statistic 
                title="درصد استفاده" 
                value={coupon.usageLimit ? Math.round((coupon.usedCount / coupon.usageLimit) * 100) : 0}
                suffix="%" 
              />
            </Col>
          </Row>
          <div style={{ marginTop: 16 }}>
            <p><strong>کد:</strong> {coupon.code}</p>
            <p><strong>نوع:</strong> {getTypeText(coupon.type)}</p>
            <p><strong>ایجاد:</strong> {new Date(coupon.createdAt).toLocaleDateString('fa-IR')}</p>
            {coupon.validTo && (
              <p><strong>انقضا:</strong> {new Date(coupon.validTo).toLocaleDateString('fa-IR')}</p>
            )}
          </div>
        </div>
      )
    });
  };

  const getTypeText = (type: string): string => {
    const texts = {
      'PERCENTAGE': 'درصدی',
      'FIXED_AMOUNT': 'مبلغ ثابت',
      'FREE_SHIPPING': 'ارسال رایگان'
    };
    return texts[type as keyof typeof texts] || type;
  };

  const getTypeColor = (type: string): string => {
    const colors = {
      'PERCENTAGE': 'blue',
      'FIXED_AMOUNT': 'green',
      'FREE_SHIPPING': 'orange'
    };
    return colors[type as keyof typeof colors] || 'default';
  };

  const columns = [
    {
      title: 'کد کوپن',
      dataIndex: 'code',
      key: 'code',
      width: 160,
      render: (code: string) => (
        <Space>
          <Tag color="cyan" style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 'bold' }}>
            {code}
          </Tag>
          <Tooltip title="کپی کد">
            <Button 
              size="small" 
              type="text" 
              icon={<CopyOutlined />}
              onClick={() => copyCode(code)}
            />
          </Tooltip>
        </Space>
      )
    },
    {
      title: 'نام و توضیحات',
      dataIndex: 'name',
      key: 'name',
      width: 250,
      render: (text: string, record: Coupon) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{text}</div>
          {record.description && (
            <div style={{ fontSize: '12px', color: '#666', lineHeight: 1.3 }}>
              {record.description}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'نوع و مقدار تخفیف',
      dataIndex: 'type',
      key: 'type',
      width: 180,
      render: (type: string, record: Coupon) => (
        <div>
          <Tag color={getTypeColor(type)} style={{ marginBottom: 4 }}>
            {getTypeText(type)}
          </Tag>
          <div style={{ fontSize: '13px', fontWeight: 'bold' }}>
            {type === 'PERCENTAGE' ? `${record.value}%` : 
             type === 'FIXED_AMOUNT' ? `${record.value.toLocaleString()} ﷼` : 
             'ارسال رایگان'}
          </div>
          {record.maxDiscount && type === 'PERCENTAGE' && (
            <div style={{ fontSize: '11px', color: '#666' }}>
              حداکثر: {record.maxDiscount.toLocaleString()} ﷼
            </div>
          )}
          {record.minOrder && (
            <div style={{ fontSize: '11px', color: '#666' }}>
              حداقل: {record.minOrder.toLocaleString()} ﷼
            </div>
          )}
        </div>
      )
    },
    {
      title: 'استفاده',
      key: 'usage',
      width: 140,
      render: (_, record: Coupon) => {
        const usagePercent = record.usageLimit 
          ? (record.usedCount / record.usageLimit) * 100 
          : 0;
        
        return (
          <div>
            <div style={{ marginBottom: '4px', fontSize: '13px' }}>
              <span style={{ fontWeight: 'bold' }}>{record.usedCount}</span>
              <span style={{ color: '#666' }}> / {record.usageLimit || '∞'}</span>
            </div>
            {record.usageLimit && (
              <Progress 
                percent={Math.round(usagePercent)} 
                size="small" 
                showInfo={false}
                strokeColor={
                  usagePercent > 90 ? '#ff4d4f' : 
                  usagePercent > 70 ? '#fa8c16' : '#1890ff'
                }
              />
            )}
            <div style={{ fontSize: '11px', color: '#666', marginTop: 2 }}>
              هر کاربر: {record.userUsageLimit}
            </div>
          </div>
        );
      }
    },
    {
      title: 'وضعیت',
      dataIndex: 'active',
      key: 'active',
      width: 120,
      render: (active: boolean, record: Coupon) => {
        const now = new Date();
        const validFrom = record.validFrom ? new Date(record.validFrom) : null;
        const validTo = record.validTo ? new Date(record.validTo) : null;
        
        let status = 'فعال';
        let color = 'success';
        
        if (!active) {
          status = 'غیرفعال';
          color = 'default';
        } else if (validFrom && now < validFrom) {
          status = 'آینده';
          color = 'processing';
        } else if (validTo && now > validTo) {
          status = 'منقضی';
          color = 'error';
        } else if (record.usageLimit && record.usedCount >= record.usageLimit) {
          status = 'تمام شده';
          color = 'warning';
        }
        
        return <Badge status={color as any} text={status} />;
      }
    },
    {
      title: 'تاریخ انقضا',
      dataIndex: 'validTo',
      key: 'validTo',
      width: 130,
      render: (date: string) => {
        if (!date) return <Tag color="green">بدون انقضا</Tag>;
        
        const expiry = new Date(date);
        const now = new Date();
        const isExpired = expiry <= now;
        const daysLeft = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        return (
          <div>
            <div style={{ fontSize: '12px' }}>
              {expiry.toLocaleDateString('fa-IR')}
            </div>
            {!isExpired && daysLeft <= 7 && (
              <Tag color="orange" style={{ fontSize: '11px' }}>
                {daysLeft} روز مانده
              </Tag>
            )}
          </div>
        );
      }
    },
    {
      title: 'عملیات',
      key: 'actions',
      width: 150,
      fixed: 'right' as const,
      render: (_, record: Coupon) => {
        const items: MenuProps['items'] = [
          {
            key: 'toggle',
            label: record.active ? 'غیرفعال کردن' : 'فعال کردن',
          },
          {
            key: 'duplicate',
            label: 'کپی کوپن',
          },
          { type: 'divider' },
          {
            key: 'view-analytics',
            label: 'آمار استفاده',
          },
        ];
        return (
          <Space>
            <Tooltip title="ویرایش">
              <Button 
                size="small" 
                icon={<EditOutlined />}
                onClick={() => openModal(record)}
              />
            </Tooltip>
            <Dropdown
              trigger={['click']}
              menu={{
                items,
                onClick: ({ key }) => {
                  if (key === 'toggle') return toggleCouponStatus(record);
                  if (key === 'duplicate') return duplicateCoupon(record);
                  if (key === 'view-analytics') return viewCouponAnalytics(record);
                }
              }}
            >
              <Button size="small" icon={<MoreOutlined />} />
            </Dropdown>
            <Popconfirm
              title="حذف کوپن"
              description={`آیا از حذف کوپن "${record.name}" اطمینان دارید؟`}
              onConfirm={() => handleDelete(record.id)}
              okText="حذف"
              cancelText="انصراف"
              okType="danger"
            >
              <Tooltip title="حذف">
                <Button 
                  size="small" 
                  danger
                  icon={<DeleteOutlined />}
                />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      }
    }
  ];

  // فیلتر کوپن‌ها بر اساس جستجو و فیلترها
  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = !searchText || 
      coupon.code.toLowerCase().includes(searchText.toLowerCase()) ||
      coupon.name.toLowerCase().includes(searchText.toLowerCase()) ||
      (coupon.description && coupon.description.toLowerCase().includes(searchText.toLowerCase()));
    
    const now = new Date();
    let matchesStatus = true;
    
    if (statusFilter !== 'all') {
      switch (statusFilter) {
        case 'active':
          matchesStatus = !!(coupon.active && 
            (!coupon.validTo || new Date(coupon.validTo) > now) &&
            (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit));
          break;
        case 'inactive':
          matchesStatus = !coupon.active;
          break;
        case 'expired':
          matchesStatus = !!(coupon.validTo && new Date(coupon.validTo) <= now);
          break;
        case 'exhausted':
          matchesStatus = !!(coupon.usageLimit && coupon.usedCount >= coupon.usageLimit);
          break;
      }
    }
    
    const matchesType = typeFilter === 'all' || coupon.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // آمار کلی
  const totalCoupons = filteredCoupons.length;
  const activeCoupons = filteredCoupons.filter(c => {
    const now = new Date();
    return c.active && 
           (!c.validTo || new Date(c.validTo) > now) &&
           (!c.usageLimit || c.usedCount < c.usageLimit);
  }).length;
  const usedCoupons = filteredCoupons.filter(c => c.usedCount > 0).length;
  const totalUsage = filteredCoupons.reduce((sum, c) => sum + c.usedCount, 0);

  return (
    <div>
      {/* فیلترها و جستجو */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="جستجو در کوپن‌ها..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="وضعیت"
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Select.Option value="all">همه وضعیت‌ها</Select.Option>
              <Select.Option value="active">
                <Badge status="success" text="فعال" />
              </Select.Option>
              <Select.Option value="inactive">
                <Badge status="default" text="غیرفعال" />
              </Select.Option>
              <Select.Option value="expired">
                <Badge status="error" text="منقضی" />
              </Select.Option>
              <Select.Option value="exhausted">
                <Badge status="warning" text="تمام شده" />
              </Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="نوع تخفیف"
              value={typeFilter}
              onChange={setTypeFilter}
            >
              <Select.Option value="all">همه انواع</Select.Option>
              <Select.Option value="PERCENTAGE">درصدی</Select.Option>
              <Select.Option value="FIXED_AMOUNT">مبلغ ثابت</Select.Option>
              <Select.Option value="FREE_SHIPPING">ارسال رایگان</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={6}>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  setSearchText('');
                  setStatusFilter('all');
                  setTypeFilter('all');
                }}
                title="پاک کردن فیلترها"
              />
              <Button
                icon={<DownloadOutlined />}
                title="دانلود گزارش"
              >
                خروجی
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>
      {/* آمار کلی */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل کوپن‌ها"
              value={totalCoupons}
              prefix={<GiftOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="فعال"
              value={activeCoupons}
              prefix={<GiftOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="استفاده شده"
              value={usedCoupons}
              prefix={<PercentageOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل استفاده"
              value={totalUsage}
              prefix={<PercentageOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* هدر */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3>مدیریت کوپن‌ها</h3>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => openModal()}
        >
          کوپن جدید
        </Button>
      </div>

      {/* جدول */}
      <Card>
        <Table
          dataSource={filteredCoupons}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} کوپن`,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </Card>

      {/* مودال ایجاد/ویرایش */}
      <Modal
        title={editingCoupon ? 'ویرایش کوپن' : 'کوپن جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingCoupon(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
  destroyOnHidden
      >
        <Form
          key={`coupon-form-${formVersion}`}
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={formInitialValues}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="code"
                label="کد کوپن"
                rules={[{ required: true, message: 'کد کوپن الزامی است' }]}
              >
                <Input 
                  placeholder="کد کوپن"
                  addonAfter={
                    <Button size="small" onClick={generateRandomCode}>
                      تولید
                    </Button>
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="name"
                label="نام کوپن"
                rules={[{ required: true, message: 'نام کوپن الزامی است' }]}
              >
                <Input placeholder="نام کوپن" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="توضیحات"
          >
            <TextArea rows={2} placeholder="توضیحات کوپن" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="type"
                label="نوع تخفیف"
                rules={[{ required: true, message: 'نوع تخفیف الزامی است' }]}
              >
                <Select 
                  placeholder="نوع تخفیف"
                  options={[
                    { value: 'PERCENTAGE', label: 'درصدی' },
                    { value: 'FIXED_AMOUNT', label: 'مبلغ ثابت' },
                    { value: 'FREE_SHIPPING', label: 'ارسال رایگان' }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="value"
                label="مقدار تخفیف"
                rules={[{ required: true, message: 'مقدار تخفیف الزامی است' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="مقدار"
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="maxDiscount"
                label="حداکثر تخفیف (تومان)"
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="حداکثر تخفیف"
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="minOrder"
                label="حداقل سفارش (تومان)"
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="حداقل سفارش"
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="usageLimit"
                label="محدودیت استفاده"
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="تعداد استفاده"
                  min={1}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="userUsageLimit"
                label="محدودیت هر کاربر"
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="تعداد برای هر کاربر"
                  min={1}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="validFrom" label="تاریخ شروع">
                <FormCalendar language="fa" placeholder="تاریخ شروع" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="validTo" label="تاریخ پایان">
                <FormCalendar language="fa" placeholder="تاریخ پایان" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="active"
            label="وضعیت کوپن"
            valuePropName="checked"
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingCoupon ? 'ویرایش' : 'ایجاد'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingCoupon(null);
                form.resetFields();
              }}>
                انصراف
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
