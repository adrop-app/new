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
  App,
  Popconfirm,
  Row,
  Col,
  Statistic,
  Descriptions,
  Badge,
  Tooltip,
  Divider
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  TeamOutlined,
  UserOutlined,
  FilterOutlined,
  EyeOutlined,
  BarChartOutlined,
  ShoppingOutlined,
  CrownOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { TextArea } = Input;

interface Segment {
  id: string;
  name: string;
  description?: string;
  conditions: string;
  memberCount: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SegmentCondition {
  field: string;
  operator: string;
  value: string | number;
}

export default function SegmentsTab() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [editingSegment, setEditingSegment] = useState<Segment | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    fetchSegments();
  }, []);

  const fetchSegments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/marketing/segments');
      const data = await response.json();
      setSegments(data || []);
    } catch (error) {
      message.error('خطا در دریافت بخش‌ها');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const method = editingSegment ? 'PUT' : 'POST';
      const url = editingSegment 
        ? `/api/marketing/segments/${editingSegment.id}`
        : '/api/marketing/segments';
      const payload = {
        ...values,
        conditions: Array.isArray(values.conditions) ? values.conditions : []
      };
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.error) throw new Error(result?.error || 'خطا در ذخیره بخش');
      
      await fetchSegments();
      setModalVisible(false);
      setEditingSegment(null);
      form.resetFields();
      message.success(editingSegment ? 'بخش ویرایش شد' : 'بخش جدید ایجاد شد');
    } catch (error) {
      message.error('خطا در ذخیره بخش');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/segments/${id}`, {
        method: 'DELETE'
      });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result?.error) throw new Error(result?.error || 'خطا در حذف بخش');
      
      await fetchSegments();
      message.success('بخش حذف شد');
    } catch (error) {
      message.error('خطا در حذف بخش');
    }
  };

  const handleEdit = (segment: Segment) => {
    setEditingSegment(segment);
    form.setFieldsValue({
      name: segment.name,
      description: segment.description,
  conditions: (() => { try { return JSON.parse(segment.conditions || '[]') } catch { return [] } })()
    });
    setModalVisible(true);
  };

  const handlePreview = async (segment: Segment) => {
    try {
      setPreviewLoading(true);
      setPreviewVisible(true);
      
      const response = await fetch(`/api/marketing/segments/${segment.id}/preview`);
      const data = await response.json();
      setPreviewData(data || []);
    } catch (error) {
      message.error('خطا در دریافت پیش‌نمایش');
    } finally {
      setPreviewLoading(false);
    }
  };

  const columns = [
    {
      title: 'نام بخش',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Segment) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          {record.description && (
            <div style={{ fontSize: '12px', color: '#666' }}>
              {record.description}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'تعداد اعضا',
      dataIndex: 'memberCount',
      key: 'memberCount',
      render: (count: number) => (
        <Badge count={count} showZero color="blue" />
      )
    },
    {
      title: 'وضعیت',
      dataIndex: 'active',
      key: 'active',
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? 'فعال' : 'غیرفعال'}
        </Tag>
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
      render: (_, record: Segment) => (
        <Space>
          <Tooltip title="پیش‌نمایش اعضا">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handlePreview(record)}
            />
          </Tooltip>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="آیا از حذف این بخش مطمئن هستید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="بله"
            cancelText="خیر"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  // بدون داده تست؛ فقط داده‌های دیتابیس نمایش داده می‌شود

  return (
    <div>
      {/* آمار کلی */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="کل بخش‌ها"
              value={segments.length}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="بخش‌های فعال"
              value={segments.filter(s => s.active).length}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="کل اعضا"
              value={segments.reduce((sum, s) => sum + s.memberCount, 0)}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="میانگین اعضای هر بخش"
              value={(() => {
                const total = segments.reduce((sum, s) => sum + s.memberCount, 0);
                const count = segments.length;
                return count > 0 ? Math.round(total / count) : 0;
              })()}
              prefix={<FilterOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* جدول بخش‌ها */}
      <Card
        title="مدیریت بخش‌بندی مشتریان"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingSegment(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            بخش جدید
          </Button>
        }
      >
        <Table
          dataSource={segments}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} بخش`
          }}
        />
      </Card>

      {/* مودال ایجاد/ویرایش */}
      <Modal
        title={editingSegment ? 'ویرایش بخش' : 'بخش جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingSegment(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="نام بخش"
            rules={[{ required: true, message: 'نام بخش الزامی است' }]}
          >
            <Input placeholder="نام بخش" />
          </Form.Item>

          <Form.Item
            name="description"
            label="توضیحات"
          >
            <TextArea rows={2} placeholder="توضیحات بخش" />
          </Form.Item>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label>شرایط بخش‌بندی:</label>
              <Button
                type="dashed"
                onClick={() => {
                  const currentConditions = form.getFieldValue('conditions') || [];
                  form.setFieldValue('conditions', [...currentConditions, { field: '', operator: '', value: '' }]);
                }}
                icon={<PlusOutlined />}
                size="small"
              >
                افزودن شرط
              </Button>
            </div>
            
            <Form.List name="conditions">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <Row key={key} gutter={8} style={{ marginBottom: 8 }}>
                      <Col span={7}>
                        <Form.Item
                          {...restField}
                          name={[name, 'field']}
                          rules={[{ required: true, message: 'فیلد الزامی است' }]}
                        >
                          <Select 
                            placeholder="فیلد"
                            options={[
                              { value: 'orderCount', label: 'تعداد سفارش' },
                              { value: 'totalSpent', label: 'مجموع خرید' },
                              { value: 'lastOrderDate', label: 'آخرین سفارش' },
                              { value: 'loyaltyLevel', label: 'سطح وفاداری' },
                              { value: 'registrationDate', label: 'تاریخ عضویت' }
                            ]}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item
                          {...restField}
                          name={[name, 'operator']}
                          rules={[{ required: true, message: 'عملگر الزامی است' }]}
                        >
                          <Select 
                            placeholder="عملگر"
                            options={[
                              { value: 'gt', label: 'بیشتر از' },
                              { value: 'lt', label: 'کمتر از' },
                              { value: 'eq', label: 'برابر با' },
                              { value: 'gte', label: 'بیشتر مساوی' },
                              { value: 'lte', label: 'کمتر مساوی' },
                              { value: 'contains', label: 'شامل' }
                            ]}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={9}>
                        <Form.Item
                          {...restField}
                          name={[name, 'value']}
                          rules={[{ required: true, message: 'مقدار الزامی است' }]}
                        >
                          <Input placeholder="مقدار" />
                        </Form.Item>
                      </Col>
                      <Col span={2}>
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => remove(name)}
                        />
                      </Col>
                    </Row>
                  ))}
                </>
              )}
            </Form.List>
          </div>

          <Divider />

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingSegment ? 'ویرایش' : 'ایجاد'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingSegment(null);
                form.resetFields();
              }}>
                انصراف
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* مودال پیش‌نمایش اعضا */}
      <Modal
        title="پیش‌نمایش اعضای بخش"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={800}
      >
        <Table
          dataSource={previewData}
          loading={previewLoading}
          size="small"
          pagination={{ pageSize: 5 }}
          columns={[
            {
              title: 'نام',
              dataIndex: 'name',
              key: 'name'
            },
            {
              title: 'ایمیل',
              dataIndex: 'email',
              key: 'email'
            },
            {
              title: 'تعداد سفارش',
              dataIndex: 'orderCount',
              key: 'orderCount'
            },
            {
              title: 'مجموع خرید',
              dataIndex: 'totalSpent',
              key: 'totalSpent',
              render: (value: number) => `${value?.toLocaleString()} تومان`
            },
            {
              title: 'آخرین سفارش',
              dataIndex: 'lastOrderDate',
              key: 'lastOrderDate',
              render: (date: string) => date ? new Date(date).toLocaleDateString('fa-IR') : '-'
            }
          ]}
        />
      </Modal>
    </div>
  );
}
