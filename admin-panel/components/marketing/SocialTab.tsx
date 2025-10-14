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
  Upload,
  Popconfirm,
  Row,
  Col,
  Statistic,
  Progress,
  Badge,
  Typography,
  Image,
  App
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SendOutlined,
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  YoutubeOutlined,
  WhatsAppOutlined,
  TeamOutlined,
  UploadOutlined,
  EyeOutlined,
  LikeOutlined,
  ShareAltOutlined,
  MessageOutlined
} from '@ant-design/icons';
import FormCalendar from '@/components/common/A-Calendar/FormCalendar';

const { TextArea } = Input;
const { Text } = Typography;

interface SocialPost {
  id: string;
  content: string;
  platform: 'FACEBOOK' | 'TWITTER' | 'INSTAGRAM' | 'LINKEDIN' | 'YOUTUBE' | 'WHATSAPP' | 'TELEGRAM';
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';
  scheduledAt?: string;
  publishedAt?: string;
  imageUrl?: string;
  views: number;
  likes: number;
  shares: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
}

export default function SocialTab() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/marketing/social');
      const data = await response.json();
      setPosts(data || []);
    } catch (error) {
      message.error('خطا در دریافت پست‌ها');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const method = editingPost ? 'PUT' : 'POST';
      const url = editingPost 
        ? `/api/marketing/social/${editingPost.id}`
        : '/api/marketing/social';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      
      if (!response.ok) throw new Error('خطا در ذخیره پست');
      
      await fetchPosts();
      setModalVisible(false);
      setEditingPost(null);
      form.resetFields();
      message.success(editingPost ? 'پست ویرایش شد' : 'پست ایجاد شد');
    } catch (error) {
      message.error('خطا در ذخیره پست');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/social/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('خطا در حذف پست');
      
      await fetchPosts();
      message.success('پست حذف شد');
    } catch (error) {
      message.error('خطا در حذف پست');
    }
  };

  const handlePublish = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/social/${id}/publish`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error('خطا در انتشار پست');
      
      await fetchPosts();
      message.success('پست منتشر شد');
    } catch (error) {
      message.error('خطا در انتشار پست');
    }
  };

  const openModal = (post?: SocialPost) => {
    setEditingPost(post || null);
    if (post) {
      form.setFieldsValue({
        ...post,
  scheduledAt: post.scheduledAt || ''
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const getPlatformIcon = (platform: string) => {
    const icons: Record<string, React.ReactNode> = {
      'FACEBOOK': <FacebookOutlined style={{ color: '#1877f2' }} />,
      'TWITTER': <TwitterOutlined style={{ color: '#1da1f2' }} />,
      'INSTAGRAM': <InstagramOutlined style={{ color: '#e4405f' }} />,
      'LINKEDIN': <LinkedinOutlined style={{ color: '#0077b5' }} />,
      'YOUTUBE': <YoutubeOutlined style={{ color: '#ff0000' }} />,
      'WHATSAPP': <WhatsAppOutlined style={{ color: '#25d366' }} />,
      'TELEGRAM': <TeamOutlined style={{ color: '#0088cc' }} />
    };
    return icons[platform] || <ShareAltOutlined />;
  };

  const getPlatformText = (platform: string): string => {
    const texts: Record<string, string> = {
      'FACEBOOK': 'فیسبوک',
      'TWITTER': 'توییتر',
      'INSTAGRAM': 'اینستاگرام',
      'LINKEDIN': 'لینکداین',
      'YOUTUBE': 'یوتیوب',
      'WHATSAPP': 'واتساپ',
      'TELEGRAM': 'تلگرام'
    };
    return texts[platform] || platform;
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      'DRAFT': 'default',
      'SCHEDULED': 'blue',
      'PUBLISHED': 'success',
      'FAILED': 'error'
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status: string): string => {
    const texts: Record<string, string> = {
      'DRAFT': 'پیش‌نویس',
      'SCHEDULED': 'زمان‌بندی شده',
      'PUBLISHED': 'منتشر شده',
      'FAILED': 'ناموفق'
    };
    return texts[status] || status;
  };

  const columns = [
    {
      title: 'محتوا',
      dataIndex: 'content',
      key: 'content',
      render: (text: string, record: SocialPost) => (
        <div style={{ maxWidth: 200 }}>
          {record.imageUrl && (
            <Image
              width={60}
              height={60}
              src={record.imageUrl}
              style={{ marginBottom: 8, borderRadius: 4 }}
            />
          )}
          <div style={{ fontSize: '13px' }}>
            {text.length > 100 ? `${text.substring(0, 100)}...` : text}
          </div>
        </div>
      )
    },
    {
      title: 'پلتفرم',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform: string) => (
        <Space>
          {getPlatformIcon(platform)}
          <span>{getPlatformText(platform)}</span>
        </Space>
      )
    },
    {
      title: 'وضعیت',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge 
          status={getStatusColor(status) as any}
          text={getStatusText(status)}
        />
      )
    },
    {
      title: 'تعاملات',
      key: 'engagement',
      render: (_, record: SocialPost) => {
        if (record.status !== 'PUBLISHED') {
          return <span style={{ color: '#999' }}>-</span>;
        }

        return (
          <div style={{ minWidth: 120 }}>
            <div style={{ fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span><EyeOutlined /> {record.views}</span>
              <span><LikeOutlined /> {record.likes}</span>
            </div>
            <div style={{ fontSize: '12px', display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
              <span><ShareAltOutlined /> {record.shares}</span>
              <span><MessageOutlined /> {record.comments}</span>
            </div>
            <Progress 
              percent={record.views > 0 ? (record.likes / record.views) * 100 : 0} 
              size="small" 
              showInfo={false}
              strokeColor="#52c41a"
              style={{ marginTop: 4 }}
            />
          </div>
        );
      }
    },
    {
      title: 'زمان‌بندی',
      key: 'timing',
      render: (_, record: SocialPost) => (
        <div style={{ fontSize: '12px' }}>
          {record.scheduledAt && (
            <div>
              📅 {new Date(record.scheduledAt).toLocaleDateString('fa-IR')}
            </div>
          )}
          {record.publishedAt && (
            <div style={{ color: '#52c41a' }}>
              ✅ {new Date(record.publishedAt).toLocaleDateString('fa-IR')}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_, record: SocialPost) => (
        <Space>
          <Button 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          >
            ویرایش
          </Button>
          {record.status === 'DRAFT' && (
            <Popconfirm
              title="انتشار پست"
              description="آیا می‌خواهید این پست را منتشر کنید؟"
              onConfirm={() => handlePublish(record.id)}
              okText="انتشار"
              cancelText="انصراف"
            >
              <Button 
                size="small" 
                type="primary"
                icon={<SendOutlined />}
              >
                انتشار
              </Button>
            </Popconfirm>
          )}
          <Popconfirm
            title="حذف پست"
            description="آیا از حذف این پست اطمینان دارید؟"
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
  const totalPosts = posts.length;
  const publishedPosts = posts.filter(p => p.status === 'PUBLISHED').length;
  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const engagementRate = totalViews > 0 ? (totalLikes / totalViews) * 100 : 0;

  return (
    <div>
      {/* آمار کلی */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل پست‌ها"
              value={totalPosts}
              prefix={<ShareAltOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="منتشر شده"
              value={publishedPosts}
              prefix={<SendOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="کل بازدید"
              value={totalViews}
              prefix={<EyeOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="نرخ تعامل"
              value={engagementRate.toFixed(1)}
              suffix="%"
              prefix={<LikeOutlined />}
              valueStyle={{ color: engagementRate > 5 ? '#52c41a' : '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* راهنما */}
      <Card style={{ marginBottom: 16, backgroundColor: '#f0f9ff', border: '1px solid #91d5ff' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <ShareAltOutlined style={{ fontSize: '24px', color: '#1890ff', marginLeft: 16 }} />
          <div>
            <Text strong>مدیریت شبکه‌های اجتماعی:</Text>
            <div style={{ marginTop: 4, fontSize: '14px', color: '#666' }}>
              پست‌های خود را برای پلتفرم‌های مختلف ایجاد، زمان‌بندی و مدیریت کنید.
              برای اتصال به API های واقعی شبکه‌های اجتماعی، تنظیمات اضافی مورد نیاز است.
            </div>
          </div>
        </div>
      </Card>

      {/* هدر */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3>مدیریت شبکه‌های اجتماعی</h3>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => openModal()}
        >
          پست جدید
        </Button>
      </div>

      {/* جدول */}
      <Card>
        <Table
          dataSource={posts}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} پست`
          }}
        />
      </Card>

      {/* مودال ایجاد/ویرایش */}
      <Modal
        title={editingPost ? 'ویرایش پست' : 'پست جدید'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingPost(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="content"
            label="محتوای پست"
            rules={[{ required: true, message: 'محتوا الزامی است' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="محتوای پست"
              showCount
              maxLength={280}
            />
          </Form.Item>

          <Form.Item
            name="platform"
            label="پلتفرم"
            rules={[{ required: true, message: 'پلتفرم الزامی است' }]}
          >
            <Select 
              placeholder="انتخاب پلتفرم"
              options={[
                { value: 'FACEBOOK', label: '📘 فیسبوک' },
                { value: 'TWITTER', label: '🐦 توییتر' },
                { value: 'INSTAGRAM', label: '📷 اینستاگرام' },
                { value: 'LINKEDIN', label: '💼 لینکداین' },
                { value: 'YOUTUBE', label: '📺 یوتیوب' },
                { value: 'WHATSAPP', label: '💬 واتساپ' },
                { value: 'TELEGRAM', label: '✈️ تلگرام' }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="imageUrl"
            label="تصویر پست"
          >
            <Input placeholder="آدرس تصویر (URL)" />
          </Form.Item>

          <Form.Item name="scheduledAt" label="زمان‌بندی انتشار (اختیاری)">
            <FormCalendar language="fa" placeholder="زمان انتشار" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingPost ? 'ویرایش' : 'ایجاد'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingPost(null);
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
