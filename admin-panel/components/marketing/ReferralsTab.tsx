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
  InputNumber,
  Switch,
  Popconfirm,
  Row,
  Col,
  Statistic,
  Progress,
  Badge,
  Typography,
  App
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  ShareAltOutlined,
  GiftOutlined,
  UserAddOutlined,
  DollarOutlined,
  TrophyOutlined,
  LinkOutlined
} from '@ant-design/icons';

const { TextArea } = Input;
const { Text } = Typography;

interface Referral {
  id: string;
  code: string;
  referrerReward: number;
  refereeReward: number;
  description?: string;
  active: boolean;
  usageCount: number;
  totalReward: number;
  createdAt: string;
  updatedAt: string;
}

export default function ReferralsTab() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingReferral, setEditingReferral] = useState<Referral | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    fetchReferrals();
  }, []);

  const fetchReferrals = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/marketing/referrals');
      const data = await response.json();
      setReferrals(data || []);
    } catch (error) {
      message.error('خطا در دریافت برنامه‌های ارجاع');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const method = editingReferral ? 'PUT' : 'POST';
      const url = editingReferral 
        ? `/api/marketing/referrals/${editingReferral.id}`
        : '/api/marketing/referrals';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      
      if (!response.ok) throw new Error('خطا در ذخیره برنامه ارجاع');
      
      await fetchReferrals();
      setModalVisible(false);
      setEditingReferral(null);
      form.resetFields();
      message.success(editingReferral ? 'برنامه ارجاع ویرایش شد' : 'برنامه ارجاع ایجاد شد');
    } catch (error) {
      message.error('خطا در ذخیره برنامه ارجاع');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/referrals/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('خطا در حذف برنامه ارجاع');
      
      await fetchReferrals();
      message.success('برنامه ارجاع حذف شد');
    } catch (error) {
      message.error('خطا در حذف برنامه ارجاع');
    }
  };

  const generateReferralCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'REF';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    form.setFieldValue('code', result);
  };

  const copyReferralLink = (code: string) => {
    const link = `${window.location.origin}/register?ref=${code}`;
    navigator.clipboard.writeText(link);
    message.success('لینک ارجاع کپی شد');
  };

  const openModal = (referral?: Referral) => {
    setEditingReferral(referral || null);
    if (referral) {
      form.setFieldsValue(referral);
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const columns = [
    {
      title: 'کد ارجاع',
      dataIndex: 'code',
      key: 'code',
      render: (code: string) => (
        <Space>
          <Tag color="purple" style={{ fontFamily: 'monospace', fontSize: '14px' }}>
            {code}
          </Tag>
          <Button 
            size="small" 
            type="text" 
            icon={<LinkOutlined />}
            onClick={() => copyReferralLink(code)}
            title="کپی لینک ارجاع"
          />
        </Space>
      )
    },
    {
      title: 'پاداش معرف',
      dataIndex: 'referrerReward',
      key: 'referrerReward',
      render: (amount: number) => (
        <Text style={{ color: '#52c41a', fontWeight: 500 }}>
          {amount.toLocaleString()} تومان
        </Text>
      )
    },
    {
      title: 'پاداش معرفی‌شده',
      dataIndex: 'refereeReward',
      key: 'refereeReward',
      render: (amount: number) => (
        <Text style={{ color: '#1890ff', fontWeight: 500 }}>
          {amount.toLocaleString()} تومان
        </Text>
      )
    },
    {
      title: 'تعداد استفاده',
      dataIndex: 'usageCount',
      key: 'usageCount',
      render: (count: number) => (
        <Badge
          count={count}
          style={{ backgroundColor: '#722ed1' }}
          overflowCount={999}
        />
      )
    },
    {
      title: 'کل پاداش پرداختی',
      dataIndex: 'totalReward',
      key: 'totalReward',
      render: (amount: number) => (
        <Text style={{ color: '#fa8c16', fontWeight: 500 }}>
          {(typeof amount === 'number' && !isNaN(amount) ? amount : 0).toLocaleString()} تومان
        </Text>
      )
    },
    {
      title: 'وضعیت',
      dataIndex: 'active',
      key: 'active',
      render: (active: boolean) => (
        <Badge 
          status={active ? 'success' : 'default'}
          text={active ? 'فعال' : 'غیرفعال'}
        />
      )
    },
    {
      title: 'تاریخ ایجاد',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('fa-IR')
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_, record: Referral) => (
        <Space>
          <Button 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          >
            ویرایش
          </Button>
          <Popconfirm
            title="حذف برنامه ارجاع"
            description="آیا از حذف این برنامه ارجاع اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="حذف"
            cancelText="انصراف"
          >
            <Button 
              size="small" 
              danger
              icon={<DeleteOutlined />}
            >
              حذف
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // آمار کلی
  const totalReferrals = referrals.length;
  const activeReferrals = referrals.filter(r => r.active).length;
  const totalUsage = referrals.reduce((sum, r) => sum + r.usageCount, 0);
  const totalRewardPaid = referrals.reduce((sum, r) => sum + r.totalReward, 0);

  return (
    <div>
      {/* آمار کلی */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل برنامه‌ها"
              value={totalReferrals}
              prefix={<ShareAltOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="فعال"
              value={activeReferrals}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل ارجاع"
              value={totalUsage}
              prefix={<UserAddOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل پاداش پرداختی"
              value={totalRewardPaid.toLocaleString()}
              suffix="تومان"
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* راهنما */}
      <Card style={{ marginBottom: 16, backgroundColor: '#f6ffed', border: '1px solid #b7eb8f' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <GiftOutlined style={{ fontSize: '24px', color: '#52c41a', marginLeft: 16 }} />
          <div>
            <Text strong>نحوه کارکرد سیستم ارجاع:</Text>
            <div style={{ marginTop: 4, fontSize: '14px', color: '#666' }}>
              کاربران با استفاده از کد یا لینک ارجاع، دوستان خود را دعوت می‌کنند. 
              هم معرف و هم معرفی‌شده پاداش دریافت می‌کنند.
            </div>
          </div>
        </div>
      </Card>

      {/* هدر */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3>مدیریت برنامه‌های ارجاع</h3>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => openModal()}
        >
          برنامه ارجاع جدید
        </Button>
      </div>

      {/* جدول */}
      <Card>
        <Table
          dataSource={referrals}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} برنامه`
          }}
        />
      </Card>

      {/* مودال ایجاد/ویرایش */}
      <Modal
        title={editingReferral ? 'ویرایش برنامه ارجاع' : 'برنامه ارجاع جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingReferral(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="code"
            label="کد ارجاع"
            rules={[{ required: true, message: 'کد ارجاع الزامی است' }]}
          >
            <Input 
              placeholder="کد ارجاع"
              addonAfter={
                <Button size="small" onClick={generateReferralCode}>
                  تولید
                </Button>
              }
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="referrerReward"
                label="پاداش معرف (تومان)"
                rules={[{ required: true, message: 'پاداش معرف الزامی است' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="پاداش معرف"
                  min={0}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="refereeReward"
                label="پاداش معرفی‌شده (تومان)"
                rules={[{ required: true, message: 'پاداش معرفی‌شده الزامی است' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }}
                  placeholder="پاداش معرفی‌شده"
                  min={0}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="توضیحات"
          >
            <TextArea rows={3} placeholder="توضیحات برنامه ارجاع" />
          </Form.Item>

          <Form.Item
            name="active"
            label="وضعیت برنامه"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingReferral ? 'ویرایش' : 'ایجاد'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingReferral(null);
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
