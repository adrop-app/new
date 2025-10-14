import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  App,
  Tag,
  Space,
  Avatar,
  Tooltip
} from 'antd';
import { 
  PlusOutlined, 
  EyeOutlined,
  EditOutlined,
  UserOutlined 
} from '@ant-design/icons';
import CreateCustomerForm from '@/components/customers/CreateCustomerForm';

interface LoyaltyMember {
  id: string;
  customerId: string;
  tierId: string;
  currentPoints: number;
  totalEarnedPoints: number;
  totalSpentPoints: number;
  joinedAt: string;
  lastActivity?: string;
  isActive: boolean;
  notes?: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    avatar?: string;
  };
  tier: {
    name: string;
    color: string;
    icon?: string;
    benefits: string;
    discountPercent: number;
  };
  _count: {
    pointsTransactions: number;
    rewardRedemptions: number;
  };
}

const LoyaltyMembers: React.FC = () => {
  const { message } = App.useApp();
  const [members, setMembers] = useState<LoyaltyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState<LoyaltyMember | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<any | undefined>(undefined);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  

  useEffect(() => {
    fetchMembers();
  }, [pagination.current, pagination.pageSize]);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.current.toString(),
        limit: pagination.pageSize.toString(),
      });

      const response = await fetch(`/api/loyalty/members?${params}`);
      const result = await response.json();
      
      if (result.success) {
        setMembers(result.data);
        setPagination(prev => ({
          ...prev,
          total: result.pagination.total
        }));
      } else {
        message.error('خطا در دریافت اعضای باشگاه');
      }
    } catch (error) {
      console.error('Error fetching members:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  // حذف منطق قدیمی انتخاب مشتری؛ اکنون از فرم مشترک مشتری استفاده می‌شود

  // ایجاد مشتری جدید با همان فرم صفحه Customers
  const handleCustomerCreated = () => {
    setCustomerModalVisible(false);
    // با توجه به اتصال خودکار مشتری به عضو وفاداری، لیست اعضا را رفرش می‌کنیم
    fetchMembers();
  };

  const showMemberDetails = (member: LoyaltyMember) => {
    setSelectedMember(member);
    setDetailsModalVisible(true);
  };

  const columns = [
    {
      title: 'عضو',
      key: 'member',
      render: (_: any, record: LoyaltyMember) => (
        <div className="flex items-center">
          <Avatar 
            src={record.customer.avatar}
            icon={<UserOutlined />}
            className="mr-3"
          />
          <div>
            <div className="font-medium">{record.customer.name}</div>
            <div className="text-sm text-gray-500">{record.customer.phone}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'سطح',
      key: 'tier',
      render: (_: any, record: LoyaltyMember) => (
        <Tag color={record.tier.color}>
          {record.tier.name}
        </Tag>
      ),
    },
    {
      title: 'امتیاز فعلی',
      dataIndex: 'currentPoints',
      key: 'currentPoints',
      render: (value: number) => (
        <span className="font-medium text-blue-600">
          {value.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'کل امتیازات کسب شده',
      dataIndex: 'totalEarnedPoints',
      key: 'totalEarnedPoints',
      render: (value: number) => value.toLocaleString(),
    },
    {
      title: 'تاریخ عضویت',
      dataIndex: 'joinedAt',
      key: 'joinedAt',
      render: (date: string) => new Date(date).toLocaleDateString('fa-IR'),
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
      render: (_: any, record: LoyaltyMember) => (
        <Space>
          <Tooltip title="مشاهده جزئیات">
            <Button
              type="primary"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => showMemberDetails(record)}
            />
          </Tooltip>
          <Tooltip title="ویرایش">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={async () => {
                try {
                  // دریافت اطلاعات کامل مشتری برای پرکردن فیلدهای بیشتر (تاریخ تولد، جنسیت و ...)
                  const res = await fetch(`/api/customers/${record.customerId}`);
                  const json = await res.json();
                  if (json.success && json.data) {
                    setEditingCustomer(json.data);
                  } else {
                    // فالو بک به داده‌های حداقلی جدول در صورت خطا
                    setEditingCustomer({
                      id: record.customerId,
                      name: record.customer.name,
                      email: record.customer.email,
                      phone: record.customer.phone,
                      avatar: record.customer.avatar
                    });
                  }
                } catch (e) {
                  setEditingCustomer({
                    id: record.customerId,
                    name: record.customer.name,
                    email: record.customer.email,
                    phone: record.customer.phone,
                    avatar: record.customer.avatar
                  });
                } finally {
                  setCustomerModalVisible(true);
                }
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">مدیریت اعضای باشگاه</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingCustomer(undefined);
            setCustomerModalVisible(true);
          }}
        >
          مشتری جدید
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={members}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          showTotal: (total, range) => 
            `${range[0]}-${range[1]} از ${total} عضو`,
          onChange: (page, pageSize) => {
            setPagination({ ...pagination, current: page, pageSize });
          }
        }}
      />

      {/* استفاده از همان فرم مشتریان برای ایجاد مشتری جدید */}
      <CreateCustomerForm
        visible={customerModalVisible}
        onCancel={() => {
          setCustomerModalVisible(false);
          setEditingCustomer(undefined);
        }}
  onSuccess={handleCustomerCreated}
  editingCustomer={editingCustomer}
      />

      {/* Modal جزئیات عضو */}
      <Modal
        title="جزئیات عضو"
        open={detailsModalVisible}
        onCancel={() => setDetailsModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailsModalVisible(false)}>
            بستن
          </Button>
        ]}
        width={600}
      >
        {selectedMember && (
          <div className="space-y-4">
            <div className="flex items-center">
              <Avatar 
                src={selectedMember.customer.avatar}
                icon={<UserOutlined />}
                size={64}
                className="mr-4"
              />
              <div>
                <h3 className="text-lg font-medium">{selectedMember.customer.name}</h3>
                <p className="text-gray-500">{selectedMember.customer.phone}</p>
                {selectedMember.customer.email && (
                  <p className="text-gray-500">{selectedMember.customer.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card size="small" title="امتیازات">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>امتیاز فعلی:</span>
                    <span className="font-medium text-blue-600">
                      {selectedMember.currentPoints.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>کل امتیازات کسب شده:</span>
                    <span>{selectedMember.totalEarnedPoints.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>کل امتیازات مصرف شده:</span>
                    <span>{selectedMember.totalSpentPoints.toLocaleString()}</span>
                  </div>
                </div>
              </Card>

              <Card size="small" title="فعالیت">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>تراکنش‌ها:</span>
                    <span>{selectedMember._count.pointsTransactions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>جوایز دریافتی:</span>
                    <span>{selectedMember._count.rewardRedemptions}</span>
                  </div>
                </div>
              </Card>
            </div>

            <Card size="small" title="سطح فعلی">
              <Tag color={selectedMember.tier.color} className="mb-2">
                {selectedMember.tier.name}
              </Tag>
            </Card>
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default LoyaltyMembers;
