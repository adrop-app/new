import React, { useState, useEffect, useMemo } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  Switch,
  App,
  Popconfirm,
  Tag,
  Space,
  Tooltip
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  InfoCircleOutlined 
} from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;

interface PointsRule {
  id: string;
  name: string;
  description?: string;
  action: string;
  pointsEarned: number;
  conditions: string;
  multiplier: number;
  validFrom?: string;
  validUntil?: string;
  maxUsage?: number;
  currentUsage: number;
  isActive: boolean;
  priority: number;
  createdAt: string;
}

const LoyaltyPointsRules: React.FC = () => {
  const { message } = App.useApp();
  const [rules, setRules] = useState<PointsRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<PointsRule | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/points-rules');
      const result = await response.json();
      
      if (result.success) {
        setRules(result.data);
      } else {
        message.error('خطا در دریافت قوانین امتیازدهی');
      }
    } catch (error) {
      console.error('Error fetching rules:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const url = editingRule 
        ? `/api/loyalty/points-rules/${editingRule.id}` 
        : '/api/loyalty/points-rules';
      
      const method = editingRule ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(editingRule ? 'قانون با موفقیت ویرایش شد' : 'قانون جدید با موفقیت ثبت شد');
        setModalVisible(false);
        setEditingRule(null);
        form.resetFields();
        fetchRules();
      } else {
        message.error(result.error || 'خطا در ذخیره قانون');
      }
    } catch (error) {
      console.error('Error saving rule:', error);
      message.error('خطا در ذخیره اطلاعات');
    }
  };

  const handleEdit = (rule: PointsRule) => {
    setEditingRule(rule);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/loyalty/points-rules/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('قانون با موفقیت حذف شد');
        fetchRules();
      } else {
        message.error('خطا در حذف قانون');
      }
    } catch (error) {
      console.error('Error deleting rule:', error);
      message.error('خطا در حذف قانون');
    }
  };

  const actionTypes = [
    { value: 'PURCHASE', label: 'خرید', description: 'امتیاز برای هر خرید' },
    { value: 'REGISTRATION', label: 'ثبت‌نام', description: 'امتیاز خوش‌آمدگویی' },
    { value: 'REFERRAL', label: 'معرفی دوست', description: 'امتیاز معرفی کننده' },
    { value: 'BIRTHDAY', label: 'تولد', description: 'امتیاز ویژه تولد' },
    { value: 'REVIEW', label: 'نظر و امتیاز', description: 'امتیاز برای نظردهی' },
    { value: 'SOCIAL_SHARE', label: 'اشتراک‌گذاری', description: 'امتیاز اشتراک‌گذاری' },
    { value: 'CHECK_IN', label: 'حضور', description: 'امتیاز حضور در فروشگاه' }
  ];

  const columns = [
    {
      title: 'نام قانون',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: PointsRule) => (
        <div>
          <div className="font-medium">{text}</div>
          {record.description && (
            <div className="text-sm text-gray-500">{record.description}</div>
          )}
        </div>
      ),
    },
    {
      title: 'نوع فعالیت',
      dataIndex: 'action',
      key: 'action',
      render: (action: string) => {
        const actionType = actionTypes.find(a => a.value === action);
        return (
          <Tag color="blue">
            {actionType?.label || action}
          </Tag>
        );
      },
    },
    {
      title: 'امتیاز',
      dataIndex: 'pointsEarned',
      key: 'pointsEarned',
      render: (points: number, record: PointsRule) => (
        <div className="text-center">
          <div className="font-medium text-green-600">{points}</div>
          {record.multiplier !== 1 && (
            <div className="text-xs text-gray-500">ضریب: {record.multiplier}x</div>
          )}
        </div>
      ),
    },
    {
      title: 'محدودیت استفاده',
      key: 'usage',
      render: (_: any, record: PointsRule) => (
        <div className="text-center">
          {record.maxUsage ? (
            <div>
              <div>{record.currentUsage} / {record.maxUsage}</div>
              <div className="text-xs text-gray-500">استفاده شده</div>
            </div>
          ) : (
            <Tag color="green">نامحدود</Tag>
          )}
        </div>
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
      render: (_: any, record: PointsRule) => (
        <Space>
          <Tooltip title="ویرایش">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="آیا از حذف این قانون اطمینان دارید؟"
            onConfirm={() => handleDelete(record.id)}
            okText="بله"
            cancelText="خیر"
          >
            <Tooltip title="حذف">
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">قوانین امتیازدهی</h2>
            <p className="text-gray-600">
              تعریف و مدیریت قوانین کسب امتیاز برای فعالیت‌های مختلف
            </p>
          </div>
      <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
        setEditingRule(null);
        setModalVisible(true);
            }}
          >
            قانون جدید
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={rules}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} قانون`,
          }}
        />
      </Card>

      <Modal
        title={editingRule ? 'ویرایش قانون امتیازدهی' : 'قانون امتیازدهی جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingRule(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          key={editingRule ? editingRule.id : 'new'}
          initialValues={editingRule ? {
            ...editingRule,
            conditions: (() => {
              try { return editingRule.conditions ? JSON.parse(editingRule.conditions) : {}; } catch { return {}; }
            })()
          } : { isActive: true, multiplier: 1, priority: 0 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label="نام قانون"
              rules={[{ required: true, message: 'نام قانون الزامی است' }]}
            >
              <Input placeholder="مثل: امتیاز خرید" />
            </Form.Item>

            <Form.Item
              name="action"
              label="نوع فعالیت"
              rules={[{ required: true, message: 'نوع فعالیت الزامی است' }]}
            >
              <Select placeholder="انتخاب کنید">
                {actionTypes.map(action => (
                  <Option key={action.value} value={action.value}>
                    <div>
                      <div>{action.label}</div>
                      <div className="text-xs text-gray-500">{action.description}</div>
                    </div>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="description"
            label="توضیحات"
          >
            <TextArea 
              rows={2} 
              placeholder="توضیح مختصری از این قانون..."
            />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Form.Item
              name="pointsEarned"
              label="امتیاز کسب شده"
              rules={[{ required: true, message: 'امتیاز الزامی است' }]}
            >
              <InputNumber
                min={1}
                placeholder="مثل: 10"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="multiplier"
              label="ضریب امتیاز"
              tooltip="برای کمپین‌های ویژه می‌توان ضریب امتیاز را افزایش داد"
            >
              <InputNumber
                min={0.1}
                max={10}
                step={0.1}
                placeholder="1.0"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="maxUsage"
              label="حداکثر استفاده"
              tooltip="تعداد دفعات قابل استفاده (خالی = نامحدود)"
            >
              <InputNumber
                min={1}
                placeholder="نامحدود"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="priority"
              label="اولویت"
              tooltip="در صورت تداخل قوانین، قانون با اولویت بالاتر اجرا می‌شود"
            >
              <InputNumber
                min={0}
                placeholder="0"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="isActive"
              label="وضعیت"
              valuePropName="checked"
            >
              <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setModalVisible(false)}>
              لغو
            </Button>
            <Button type="primary" htmlType="submit">
              {editingRule ? 'ویرایش' : 'ثبت'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default LoyaltyPointsRules;
