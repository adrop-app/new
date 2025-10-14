import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  ColorPicker, 
  Switch,
  App,
  Popconfirm,
  Tag,
  Space
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  CrownOutlined 
} from '@ant-design/icons';

interface LoyaltyTier {
  id: string;
  name: string;
  nameEn?: string;
  description?: string;
  color: string;
  icon?: string;
  minPoints: number;
  maxPoints?: number;
  benefits: string;
  discountPercent: number;
  priority: number;
  isActive: boolean;
  createdAt: string;
  _count: {
    members: number;
  };
}

const LoyaltyTiers: React.FC = () => {
  const [tiers, setTiers] = useState<LoyaltyTier[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTier, setEditingTier] = useState<LoyaltyTier | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    fetchTiers();
  }, []);

  const fetchTiers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/tiers');
      const result = await response.json();
      
      if (result.success) {
        setTiers(result.data);
      } else {
        message.error('خطا در دریافت سطوح وفاداری');
      }
    } catch (error) {
      console.error('Error fetching tiers:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdate = async (values: any) => {
    try {
      const url = editingTier 
        ? `/api/loyalty/tiers/${editingTier.id}`
        : '/api/loyalty/tiers';
      
      const method = editingTier ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          benefits: Array.isArray(values.benefits) ? values.benefits : []
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(
          editingTier ? 'سطح وفاداری ویرایش شد' : 'سطح وفاداری جدید ایجاد شد'
        );
        setModalVisible(false);
        setEditingTier(null);
        form.resetFields();
        fetchTiers();
      } else {
        message.error(result.error || 'خطا در عملیات');
      }
    } catch (error) {
      console.error('Error saving tier:', error);
      message.error('خطا در ذخیره اطلاعات');
    }
  };

  const handleEdit = (tier: LoyaltyTier) => {
    setEditingTier(tier);
    form.setFieldsValue({
      ...tier,
      benefits: tier.benefits ? JSON.parse(tier.benefits) : []
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/loyalty/tiers/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('سطح وفاداری حذف شد');
        fetchTiers();
      } else {
        message.error(result.error || 'خطا در حذف');
      }
    } catch (error) {
      console.error('Error deleting tier:', error);
      message.error('خطا در حذف سطح');
    }
  };

  const columns = [
    {
      title: 'نام سطح',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: LoyaltyTier) => (
        <div className="flex items-center">
          <div 
            className="w-4 h-4 rounded-full mr-3"
            style={{ backgroundColor: record.color }}
          />
          <span className="font-medium">{text}</span>
        </div>
      ),
    },
    {
      title: 'حداقل امتیاز',
      dataIndex: 'minPoints',
      key: 'minPoints',
      render: (value: number) => value.toLocaleString(),
    },
    {
      title: 'حداکثر امتیاز',
      dataIndex: 'maxPoints',
      key: 'maxPoints',
      render: (value: number | null) => value ? value.toLocaleString() : 'نامحدود',
    },
    {
      title: 'درصد تخفیف',
      dataIndex: 'discountPercent',
      key: 'discountPercent',
      render: (value: number) => `${value}%`,
    },
    {
      title: 'تعداد اعضا',
      dataIndex: ['_count', 'members'],
      key: 'memberCount',
      render: (value: number) => (
        <Tag color="blue">{value} نفر</Tag>
      ),
    },
    {
      title: 'وضعیت',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (value: boolean) => (
        <Tag color={value ? 'green' : 'red'}>
          {value ? 'فعال' : 'غیرفعال'}
        </Tag>
      ),
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_: any, record: LoyaltyTier) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="آیا از حذف این سطح اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="بله"
            cancelText="خیر"
          >
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">مدیریت سطوح وفاداری</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingTier(null);
            form.resetFields();
            setModalVisible(true);
          }}
        >
          سطح جدید
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={tiers}
        rowKey="id"
        loading={loading}
        pagination={{
          showSizeChanger: true,
          showTotal: (total, range) => 
            `${range[0]}-${range[1]} از ${total} سطح`,
        }}
      />

      <Modal
        title={editingTier ? 'ویرایش سطح وفاداری' : 'سطح وفاداری جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingTier(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateOrUpdate}
          initialValues={{
            color: '#1890ff',
            discountPercent: 0,
            priority: 0,
            isActive: true
          }}
        >
          <Form.Item
            name="name"
            label="نام سطح"
            rules={[{ required: true, message: 'نام سطح الزامی است' }]}
          >
            <Input placeholder="مثل: برنز، نقره‌ای، طلایی" />
          </Form.Item>

          <Form.Item
            name="nameEn"
            label="نام انگلیسی"
          >
            <Input placeholder="Bronze, Silver, Gold" />
          </Form.Item>

          <Form.Item
            name="description"
            label="توضیحات"
          >
            <Input.TextArea rows={3} placeholder="توضیحات درباره این سطح" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="minPoints"
              label="حداقل امتیاز"
              rules={[{ required: true, message: 'حداقل امتیاز الزامی است' }]}
            >
              <InputNumber 
                min={0} 
                className="w-full"
                placeholder="0" 
              />
            </Form.Item>

            <Form.Item
              name="maxPoints"
              label="حداکثر امتیاز"
            >
              <InputNumber 
                min={0} 
                className="w-full"
                placeholder="نامحدود" 
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="discountPercent"
              label="درصد تخفیف (%)"
            >
              <InputNumber 
                min={0} 
                max={100} 
                className="w-full"
              />
            </Form.Item>

            <Form.Item
              name="priority"
              label="اولویت"
            >
              <InputNumber 
                min={0} 
                className="w-full"
              />
            </Form.Item>
          </div>

          <Form.Item
            name="color"
            label="رنگ"
          >
            <ColorPicker showText />
          </Form.Item>

          <Form.Item
            name="isActive"
            label="وضعیت"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setModalVisible(false)}>
              انصراف
            </Button>
            <Button type="primary" htmlType="submit">
              {editingTier ? 'ویرایش' : 'ایجاد'}
            </Button>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};

export default LoyaltyTiers;
