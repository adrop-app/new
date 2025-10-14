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
  Upload,
  App,
  Popconfirm,
  Tag,
  Space,
  Image,
  Progress,
  Tooltip
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  UploadOutlined,
  GiftOutlined 
} from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;

interface Reward {
  id: string;
  title: string;
  description?: string;
  type: string;
  value: number;
  pointsCost: number;
  maxQuantity?: number;
  usedQuantity: number;
  image?: string;
  termsConditions?: string;
  validFrom?: string;
  validUntil?: string;
  minTierRequired?: string;
  maxUsagePerMember?: number;
  isActive: boolean;
  priority: number;
  createdAt: string;
}

const LoyaltyRewards: React.FC = () => {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const [uploading, setUploading] = useState(false);
  const [imageFileList, setImageFileList] = useState<any[]>([]);

  // Derive initial form values safely to avoid setFieldsValue before mount
  const initialFormValues = useMemo(() => {
    if (!editingReward) return { isActive: true, priority: 0 } as any;
    return {
      title: editingReward.title,
      description: editingReward.description,
      type: editingReward.type,
      value: editingReward.value,
      pointsCost: editingReward.pointsCost,
      maxQuantity: editingReward.maxQuantity ?? undefined,
      maxUsagePerMember: editingReward.maxUsagePerMember ?? undefined,
      priority: editingReward.priority ?? 0,
  termsConditions: editingReward.termsConditions ?? undefined,
      isActive: editingReward.isActive,
    };
  }, [editingReward]);

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/rewards');
      const result = await response.json();
      
      if (result.success) {
        setRewards(result.data);
      } else {
        message.error('خطا در دریافت جوایز');
      }
    } catch (error) {
      console.error('Error fetching rewards:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const url = editingReward 
        ? `/api/loyalty/rewards/${editingReward.id}` 
        : '/api/loyalty/rewards';
      
      const method = editingReward ? 'PUT' : 'POST';
      let imageUrl: string | undefined = undefined;

      // Handle image upload if a new file is selected
      const newFile = imageFileList[0]?.originFileObj as File | undefined;
      if (newFile) {
        const formData = new FormData();
        // Our upload API expects "images" field (array supported)
        formData.append('images', newFile);
        setUploading(true);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        const uploadJson = await uploadRes.json().catch(() => ({}));
        setUploading(false);
        if (!uploadRes.ok || !uploadJson?.success || !Array.isArray(uploadJson?.data) || !uploadJson.data[0]) {
          message.error(uploadJson?.message || 'آپلود تصویر ناموفق بود');
          return;
        }
        imageUrl = uploadJson.data[0];
      }
      
      // Normalize termsConditions: if the user entered JSON, keep as object; otherwise string
      let terms = values.termsConditions;
      if (typeof terms === 'string') {
        const trimmed = terms.trim();
        if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
          try { terms = JSON.parse(trimmed); } catch { /* ignore */ }
        }
      }

      const payload = {
        ...values,
        termsConditions: terms,
        // API accepts title or name; ensure title is provided
        title: values.title,
        image: imageUrl !== undefined ? imageUrl : editingReward?.image,
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(editingReward ? 'جایزه با موفقیت ویرایش شد' : 'جایزه جدید با موفقیت ثبت شد');
        setModalVisible(false);
  setEditingReward(null);
  form.resetFields();
  setImageFileList([]);
        fetchRewards();
      } else {
        message.error(result.error || 'خطا در ذخیره جایزه');
      }
    } catch (error) {
      console.error('Error saving reward:', error);
      message.error('خطا در ذخیره اطلاعات');
    }
  };

  const handleEdit = (reward: Reward) => {
    setEditingReward(reward);
    // Set preview image if exists
    if (reward.image) {
      setImageFileList([
        {
          uid: '-1',
          name: 'image',
          status: 'done',
          url: reward.image,
        },
      ]);
    } else {
      setImageFileList([]);
    }
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/loyalty/rewards/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('جایزه با موفقیت حذف شد');
        fetchRewards();
      } else {
        message.error('خطا در حذف جایزه');
      }
    } catch (error) {
      console.error('Error deleting reward:', error);
      message.error('خطا در حذف جایزه');
    }
  };

  const rewardTypes = [
    { value: 'DISCOUNT_PERCENT', label: 'تخفیف درصدی', description: 'درصد تخفیف از کل سفارش' },
    { value: 'DISCOUNT_FIXED', label: 'تخفیف ثابت', description: 'مبلغ ثابت تخفیف' },
    { value: 'FREE_ITEM', label: 'محصول رایگان', description: 'دریافت محصول خاص رایگان' },
    { value: 'GIFT', label: 'هدیه', description: 'دریافت هدیه فیزیکی' },
    { value: 'FREE_DELIVERY', label: 'ارسال رایگان', description: 'ارسال رایگان سفارش' },
    { value: 'CASHBACK', label: 'برگشت وجه', description: 'برگشت مبلغی به حساب' }
  ];

  const getAvailabilityPercent = (reward: Reward) => {
    if (!reward.maxQuantity) return 100;
    const remaining = reward.maxQuantity - reward.usedQuantity;
    return (remaining / reward.maxQuantity) * 100;
  };

  const columns = [
    {
      title: 'جایزه',
      key: 'reward',
      render: (_: any, record: Reward) => (
        <div className="flex items-center gap-3 min-w-0">
          {record.image ? (
            <Image
              src={record.image}
              alt={record.title}
              width={48}
              height={48}
              preview={false}
              style={{ objectFit: 'cover', borderRadius: 8 }}
              className="flex-shrink-0"
            />
          ) : (
            <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
              <GiftOutlined className="text-gray-400" />
            </div>
          )}
          <div className="min-w-0">
            <div className="font-medium break-words whitespace-normal">{record.title}</div>
            {record.description && (
              <div className="text-sm text-gray-500 break-words whitespace-normal">{record.description}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'نوع',
      dataIndex: 'type',
      key: 'type',
      ellipsis: true as any,
      responsive: ['md'] as any,
      render: (type: string) => {
        const rewardType = rewardTypes.find(r => r.value === type);
        return (
          <Tag color="purple">
            {rewardType?.label || type}
          </Tag>
        );
      },
    },
    {
      title: 'ارزش',
      dataIndex: 'value',
      key: 'value',
      ellipsis: true as any,
      responsive: ['sm'] as any,
      render: (value: number, record: Reward) => (
        <div className="text-center">
          <div className="font-medium text-green-600">
            {record.type.includes('PERCENT') ? `${value}%` : `${value.toLocaleString()} تومان`}
          </div>
        </div>
      ),
    },
    {
      title: 'امتیاز مورد نیاز',
      dataIndex: 'pointsCost',
      key: 'pointsCost',
      ellipsis: true as any,
      responsive: ['sm'] as any,
      render: (points: number) => (
        <div className="text-center font-medium text-blue-600">
          {points.toLocaleString()} امتیاز
        </div>
      ),
    },
    {
      title: 'موجودی',
      key: 'availability',
      responsive: ['md'] as any,
      render: (_: any, record: Reward) => (
        <div className="text-center">
          {record.maxQuantity ? (
            <div>
              <Progress
                type="circle"
                size={50}
                percent={getAvailabilityPercent(record)}
                format={() => `${record.maxQuantity! - record.usedQuantity}`}
              />
              <div className="text-xs text-gray-500 mt-1">
                {record.usedQuantity} استفاده شده
              </div>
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
      responsive: ['lg'] as any,
      render: (value: boolean) => (
        <Tag color={value ? 'green' : 'red'}>
          {value ? 'فعال' : 'غیرفعال'}
        </Tag>
      ),
    },
    {
      title: 'عملیات',
      key: 'actions',
      width: 120,
      render: (_: any, record: Reward) => (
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
            title="آیا از حذف این جایزه اطمینان دارید؟"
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
            <h2 className="text-xl font-semibold mb-2">مدیریت جوایز</h2>
            <p className="text-gray-600">
              تعریف و مدیریت جوایز قابل مبادله با امتیاز
            </p>
          </div>
      <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingReward(null);
        setImageFileList([]);
              setModalVisible(true);
            }}
          >
            جایزه جدید
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={rewards}
          rowKey="id"
          loading={loading}
          scroll={{ x: 800 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} جایزه`,
          }}
        />
      </Card>

      <Modal
        title={editingReward ? 'ویرایش جایزه' : 'جایزه جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingReward(null);
          setImageFileList([]);
        }}
        footer={null}
  width={800}
  destroyOnHidden
      >
        <Form
          key={editingReward ? editingReward.id : 'new'}
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={initialFormValues}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="title"
              label="عنوان جایزه"
              rules={[{ required: true, message: 'عنوان جایزه الزامی است' }]}
            >
              <Input placeholder="مثل: تخفیف 20%" />
            </Form.Item>

            <Form.Item
              name="type"
              label="نوع جایزه"
              rules={[{ required: true, message: 'نوع جایزه الزامی است' }]}
            >
              <Select placeholder="انتخاب کنید">
                {rewardTypes.map(type => (
                  <Option key={type.value} value={type.value}>
                    <div>
                      <div>{type.label}</div>
                      <div className="text-xs text-gray-500">{type.description}</div>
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
              placeholder="توضیح مختصری از جایزه..."
            />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Form.Item
              name="value"
              label="ارزش جایزه"
              rules={[{ required: true, message: 'ارزش جایزه الزامی است' }]}
            >
              <InputNumber
                min={0}
                placeholder="مثل: 20 یا 50000"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="pointsCost"
              label="امتیاز مورد نیاز"
              rules={[{ required: true, message: 'امتیاز مورد نیاز الزامی است' }]}
            >
              <InputNumber
                min={1}
                placeholder="مثل: 500"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="maxQuantity"
              label="حداکثر موجودی"
              tooltip="تعداد قابل ارائه (خالی = نامحدود)"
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
              name="maxUsagePerMember"
              label="حداکثر استفاده هر عضو"
              tooltip="تعداد دفعات قابل استفاده برای هر عضو"
            >
              <InputNumber
                min={1}
                placeholder="نامحدود"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="priority"
              label="اولویت نمایش"
            >
              <InputNumber
                min={0}
                placeholder="0"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>

          <Form.Item label="تصویر جایزه">
            <Upload
              listType="picture-card"
              fileList={imageFileList}
              onChange={({ fileList }) => setImageFileList(fileList)}
              beforeUpload={() => false}
              maxCount={1}
            >
              {imageFileList.length === 0 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>انتخاب تصویر</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item
            name="termsConditions"
            label="شرایط و قوانین"
          >
            <TextArea 
              rows={3} 
              placeholder="شرایط استفاده از این جایزه..."
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label="وضعیت"
            valuePropName="checked"
          >
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setModalVisible(false)}>
              لغو
            </Button>
            <Button type="primary" htmlType="submit" loading={uploading}>
              {editingReward ? 'ویرایش' : 'ثبت'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default LoyaltyRewards;
