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
  DatePicker,
  App,
  Popconfirm,
  Tag,
  Space,
  Progress,
  Tooltip
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  RocketOutlined,
  PauseCircleOutlined 
} from '@ant-design/icons';
import ACalendar from '@/components/common/A-Calendar/A-Calendar';

const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface Campaign {
  id: string;
  title: string;
  description?: string;
  type: string;
  targetAudience: string;
  tierTargets: string;
  bonusPoints: number;
  bonusMultiplier: number;
  startDate: string;
  endDate: string;
  maxParticipants?: number;
  currentParticipants: number;
  conditions: string;
  isActive: boolean;
  autoTrigger: boolean;
  createdAt: string;
}

const LoyaltyCampaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  const initialFormValues = useMemo(() => {
    if (!editingCampaign) {
      return { isActive: true, autoTrigger: false, bonusPoints: 0, bonusMultiplier: 1, targetAudience: 'ALL' };
    }
    return {
      title: editingCampaign.title,
      description: editingCampaign.description,
      type: editingCampaign.type,
      targetAudience: editingCampaign.targetAudience,
      bonusPoints: editingCampaign.bonusPoints,
      bonusMultiplier: editingCampaign.bonusMultiplier,
      startDate: editingCampaign.startDate,
      endDate: editingCampaign.endDate,
      maxParticipants: editingCampaign.maxParticipants ?? undefined,
      conditions: editingCampaign.conditions ?? undefined,
      isActive: editingCampaign.isActive,
      autoTrigger: editingCampaign.autoTrigger,
    };
  }, [editingCampaign]);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/campaigns');
      const result = await response.json();
      
      if (result.success) {
        setCampaigns(result.data);
      } else {
        message.error('خطا در دریافت کمپین‌ها');
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const url = editingCampaign 
        ? `/api/loyalty/campaigns/${editingCampaign.id}` 
        : '/api/loyalty/campaigns';
      
      const method = editingCampaign ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          name: values.title, // API expects 'name' field
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(editingCampaign ? 'کمپین با موفقیت ویرایش شد' : 'کمپین جدید با موفقیت ثبت شد');
        setModalVisible(false);
        setEditingCampaign(null);
        form.resetFields();
        fetchCampaigns();
      } else {
        message.error(result.error || 'خطا در ذخیره کمپین');
      }
    } catch (error) {
      console.error('Error saving campaign:', error);
      message.error('خطا در ذخیره اطلاعات');
    }
  };

  const handleEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/loyalty/campaigns/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('کمپین با موفقیت حذف شد');
        fetchCampaigns();
      } else {
        message.error('خطا در حذف کمپین');
      }
    } catch (error) {
      console.error('Error deleting campaign:', error);
      message.error('خطا در حذف کمپین');
    }
  };

  const campaignTypes = [
    { value: 'BIRTHDAY', label: 'تولد', description: 'کمپین ویژه تولد اعضا' },
    { value: 'WELCOME', label: 'خوش‌آمدگویی', description: 'کمپین برای اعضای جدید' },
    { value: 'SEASONAL', label: 'فصلی', description: 'کمپین‌های فصلی و مناسبتی' },
    { value: 'REFERRAL', label: 'معرفی دوست', description: 'تشویق به معرفی دوستان' },
    { value: 'PURCHASE', label: 'خرید ویژه', description: 'کمپین خرید محصولات خاص' },
    { value: 'CUSTOM', label: 'سفارشی', description: 'کمپین با شرایط خاص' }
  ];

  const targetAudiences = [
    { value: 'ALL', label: 'همه اعضا' },
    { value: 'TIER_BASED', label: 'بر اساس سطح' },
    { value: 'NEW_MEMBERS', label: 'اعضای جدید' },
    { value: 'VIP_MEMBERS', label: 'اعضای VIP' },
    { value: 'INACTIVE_MEMBERS', label: 'اعضای غیرفعال' }
  ];

  const getProgressPercent = (campaign: Campaign) => {
    if (!campaign.maxParticipants) return 0;
    return (campaign.currentParticipants / campaign.maxParticipants) * 100;
  };

  const getCampaignStatus = (campaign: Campaign) => {
    const now = new Date();
    const startDate = new Date(campaign.startDate);
    const endDate = new Date(campaign.endDate);

    if (!campaign.isActive) return { status: 'inactive', text: 'غیرفعال', color: 'default' };
    if (now < startDate) return { status: 'scheduled', text: 'زمان‌بندی شده', color: 'blue' };
    if (now > endDate) return { status: 'ended', text: 'پایان یافته', color: 'red' };
    return { status: 'active', text: 'در حال اجرا', color: 'green' };
  };

  const columns = [
    {
      title: 'کمپین',
      key: 'campaign',
      render: (_: any, record: Campaign) => (
        <div>
          <div className="font-medium">{record.title}</div>
          {record.description && (
            <div className="text-sm text-gray-500">{record.description}</div>
          )}
          <div className="text-xs text-gray-400 mt-1">
            {new Date(record.startDate).toLocaleDateString('fa-IR')} - {new Date(record.endDate).toLocaleDateString('fa-IR')}
          </div>
        </div>
      ),
    },
    {
      title: 'نوع',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const campaignType = campaignTypes.find(c => c.value === type);
        return (
          <Tag color="cyan">
            {campaignType?.label || type}
          </Tag>
        );
      },
    },
    {
      title: 'مخاطبان',
      dataIndex: 'targetAudience',
      key: 'targetAudience',
      render: (audience: string) => {
        const target = targetAudiences.find(a => a.value === audience);
        return (
          <Tag color="purple">
            {target?.label || audience}
          </Tag>
        );
      },
    },
    {
      title: 'پاداش',
      key: 'reward',
      render: (_: any, record: Campaign) => (
        <div className="text-center">
          {record.bonusPoints > 0 && (
            <div className="text-green-600 font-medium">+{record.bonusPoints} امتیاز</div>
          )}
          {record.bonusMultiplier !== 1 && (
            <div className="text-blue-600 text-sm">ضریب: {record.bonusMultiplier}x</div>
          )}
        </div>
      ),
    },
    {
      title: 'مشارکت',
      key: 'participation',
      render: (_: any, record: Campaign) => (
        <div className="text-center">
          {record.maxParticipants ? (
            <div>
              <Progress
                type="circle"
                size={50}
                percent={getProgressPercent(record)}
                format={() => `${record.currentParticipants}/${record.maxParticipants}`}
              />
            </div>
          ) : (
            <div>
              <div className="font-medium">{record.currentParticipants}</div>
              <div className="text-xs text-gray-500">نامحدود</div>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'وضعیت',
      key: 'status',
      render: (_: any, record: Campaign) => {
        const status = getCampaignStatus(record);
        return (
          <Tag color={status.color}>
            {status.text}
          </Tag>
        );
      },
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_: any, record: Campaign) => (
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
            title="آیا از حذف این کمپین اطمینان دارید؟"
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
            <h2 className="text-xl font-semibold mb-2">کمپین‌ها و ماموریت‌ها</h2>
            <p className="text-gray-600">
              ایجاد و مدیریت کمپین‌های تشویقی برای افزایش مشارکت اعضا
            </p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingCampaign(null);
              setModalVisible(true);
            }}
          >
            کمپین جدید
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={campaigns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} کمپین`,
          }}
        />
      </Card>

      <Modal
        title={editingCampaign ? 'ویرایش کمپین' : 'کمپین جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingCampaign(null);
        }}
        footer={null}
        width={800}
        destroyOnHidden
      >
        <Form
          key={editingCampaign ? editingCampaign.id : 'new'}
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={initialFormValues}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="title"
              label="عنوان کمپین"
              rules={[{ required: true, message: 'عنوان کمپین الزامی است' }]}
            >
              <Input placeholder="مثل: کمپین تولد" />
            </Form.Item>

            <Form.Item
              name="type"
              label="نوع کمپین"
              rules={[{ required: true, message: 'نوع کمپین الزامی است' }]}
            >
              <Select placeholder="انتخاب کنید">
                {campaignTypes.map(type => (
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
              placeholder="توضیح مختصری از کمپین..."
            />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="targetAudience"
              label="مخاطبان هدف"
            >
              <Select placeholder="انتخاب کنید">
                {targetAudiences.map(audience => (
                  <Option key={audience.value} value={audience.value}>
                    {audience.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="maxParticipants"
              label="حداکثر شرکت‌کننده"
              tooltip="تعداد حداکثر شرکت‌کننده (خالی = نامحدود)"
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
              name="bonusPoints"
              label="امتیاز اضافی"
            >
              <InputNumber
                min={0}
                placeholder="0"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="bonusMultiplier"
              label="ضریب امتیاز"
            >
              <InputNumber
                min={0.1}
                max={10}
                step={0.1}
                placeholder="1.0"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="startDate"
              label="تاریخ شروع"
              rules={[{ required: true, message: 'تاریخ شروع الزامی است' }]}
            >
              <ACalendar placeholder="انتخاب تاریخ شروع" language="fa" />
            </Form.Item>

            <Form.Item
              name="endDate"
              label="تاریخ پایان"
              rules={[{ required: true, message: 'تاریخ پایان الزامی است' }]}
            >
              <ACalendar placeholder="انتخاب تاریخ پایان" language="fa" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="isActive"
              label="وضعیت"
              valuePropName="checked"
            >
              <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
            </Form.Item>

            <Form.Item
              name="autoTrigger"
              label="فعال‌سازی خودکار"
              valuePropName="checked"
            >
              <Switch checkedChildren="خودکار" unCheckedChildren="دستی" />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setModalVisible(false)}>
              لغو
            </Button>
            <Button type="primary" htmlType="submit">
              {editingCampaign ? 'ویرایش' : 'ثبت'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default LoyaltyCampaigns;
