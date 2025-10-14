'use client';

// ===============================================
// 📋 صفحه مدیریت پرسنل و دسترسی‌ها - طراحی کامل مطابق README
// ===============================================

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Tabs, 
  Button, 
  Space, 
  Table, 
  Modal, 
  Form,
  Input,
  Select,
  Upload,
  App,
  Row,
  Col,
  Tag,
  Badge,
  Typography,
  Divider,
  Descriptions,
  Avatar,
  Drawer,
  Checkbox,
  Progress,
  Switch,
  Tooltip,
  Statistic
} from 'antd';
import { 
  PlusOutlined,
  EditOutlined, 
  DeleteOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
  ReloadOutlined,
  ExportOutlined,
  ImportOutlined,
  EyeOutlined,
  UploadOutlined,
  SearchOutlined,
  FilterOutlined,
  UserAddOutlined,
  SettingOutlined,
  BankOutlined
} from '@ant-design/icons';
import { useTeamManagementStore } from '@/stores/team-management-simple';
import type { 
  Personnel as TeamMember, 
  Role as EmployeeRole, 
  SystemUser
} from '@/types/team-management';
import ACalendar from '@/components/common/A-Calendar/A-Calendar';
import FormCalendar from '@/components/common/A-Calendar/FormCalendar';
import moment from 'moment-jalaali';

const { Text, Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// Permission Categories for Role Management
const PERMISSION_CATEGORIES = [
  {
    id: 'dashboard',
    name: 'داشبورد و آمار',
    permissions: [
      { id: 'dashboard_view', name: 'مشاهده داشبورد کلی' },
      { id: 'dashboard_stats', name: 'مشاهده آمار فروش' },
      { id: 'dashboard_financial', name: 'مشاهده آمار مالی' },
      { id: 'dashboard_export', name: 'Export گزارشات' }
    ]
  },
  {
    id: 'orders',
    name: 'مدیریت سفارشات',
    permissions: [
      { id: 'orders_view', name: 'مشاهده لیست سفارشات' },
      { id: 'orders_create', name: 'ایجاد سفارش جدید' },
      { id: 'orders_edit', name: 'ویرایش سفارش' },
      { id: 'orders_cancel', name: 'لغو سفارش' },
      { id: 'orders_customer_details', name: 'مشاهده جزئیات مشتری' },
      { id: 'orders_history', name: 'مشاهده تاریخچه سفارشات' }
    ]
  },
  {
    id: 'cashier',
    name: 'صندوق و پرداخت',
    permissions: [
      { id: 'cashier_access', name: 'دسترسی به صندوق' },
      { id: 'cashier_payment', name: 'پردازش پرداخت' },
      { id: 'cashier_invoice', name: 'صدور فاکتور' },
      { id: 'cashier_daily_stats', name: 'آمار روزانه صندوق' },
      { id: 'cashier_discounts', name: 'مدیریت تخفیفات' }
    ]
  },
  {
    id: 'kitchen',
    name: 'آشپزخانه',
    permissions: [
      { id: 'kitchen_orders', name: 'مشاهده سفارشات آشپزخانه' },
      { id: 'kitchen_status', name: 'تغییر وضعیت غذا' },
      { id: 'kitchen_queue', name: 'مدیریت صف آشپزخانه' },
      { id: 'kitchen_inventory', name: 'مشاهده inventory مواد اولیه' }
    ]
  },
  {
    id: 'customers',
    name: 'مدیریت مشتریان',
    permissions: [
      { id: 'customers_view', name: 'مشاهده لیست مشتریان' },
      { id: 'customers_create', name: 'ایجاد مشتری جدید' },
      { id: 'customers_edit', name: 'ویرایش اطلاعات مشتری' },
      { id: 'customers_history', name: 'مشاهده تاریخچه سفارشات' },
      { id: 'customers_loyalty', name: 'مدیریت برنامه وفاداری' }
    ]
  },
  {
    id: 'menu',
    name: 'مدیریت منو',
    permissions: [
      { id: 'menu_view', name: 'مشاهده منو' },
      { id: 'menu_add', name: 'اضافه کردن غذا' },
      { id: 'menu_edit_prices', name: 'ویرایش قیمت‌ها' },
      { id: 'menu_categories', name: 'مدیریت دسته‌بندی‌ها' },
      { id: 'menu_inventory', name: 'تنظیم موجودی' }
    ]
  }
];

function TeamManagementPage() {
  // Antd App hook for message and modal
  const { message, modal } = App.useApp();
  
  // Helper function for generating employee code
  const generateEmployeeCode = () => `EMP-${Date.now()}`;

  // State
  const [activeTab, setActiveTab] = useState('personnel');
  const [personnelModalVisible, setPersonnelModalVisible] = useState(false);
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [personnelDetailVisible, setPersonnelDetailVisible] = useState(false);
  const [roleAssignModalVisible, setRoleAssignModalVisible] = useState(false);
  const [departmentModalVisible, setDepartmentModalVisible] = useState(false);
  
  const [editingPersonnel, setEditingPersonnel] = useState<TeamMember | null>(null);
  const [editingRole, setEditingRole] = useState<EmployeeRole | null>(null);
  const [editingDepartment, setEditingDepartment] = useState<any | null>(null);
  const [selectedPersonnel, setSelectedPersonnel] = useState<TeamMember | null>(null);
  const [selectedPersonnelForRole, setSelectedPersonnelForRole] = useState<TeamMember | null>(null);
  
  // States for role assignment tab
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string>('');
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  
  const [personnelForm] = Form.useForm();
  const [roleForm] = Form.useForm();
  const [roleAssignForm] = Form.useForm();
  const [departmentForm] = Form.useForm();

  // Filters
  const [personnelFilters, setPersonnelFilters] = useState({
    search: '',
    department: '',
    role: '',
    status: ''
  });

  // Store
  const {
    members,
    roles,
    users,
    departments,
    loading,
    error,
    fetchMembers,
    fetchRoles,
    fetchUsers,
    fetchDepartments,
    createMember,
    updateMember,
    deleteMember,
    createRole,
    updateRole,
    deleteRole,
    createUser,
    updateUser,
    deleteUser,
    createDepartment,
    updateDepartment,
    deleteDepartment
  } = useTeamManagementStore();

  // Effects
  useEffect(() => {
    fetchMembers();
    fetchRoles();
    fetchUsers();
    fetchDepartments();
  }, []);

  // Mock statistics
  const stats = {
    totalPersonnel: members?.length || 0,
    activePersonnel: members?.filter(m => m.status === 'active').length || 0,
    activeRoles: roles?.filter(r => r.isActive).length || 0,
    onLeavePersonnel: members?.filter(m => m.status === 'on-leave').length || 0
  };

  // Handlers for Personnel
  const handleCreatePersonnel = () => {
    setEditingPersonnel(null);
    personnelForm.resetFields();
    setPersonnelModalVisible(true);
  };

  const handleEditPersonnel = (personnel: TeamMember) => {
    setEditingPersonnel(personnel);
    
    // تبدیل تاریخ‌های میلادی به فارسی برای نمایش در فرم
    const convertGregorianToPersian = (gregorianDate: Date | string) => {
      if (!gregorianDate) return '';
      return moment(gregorianDate).format('jYYYY/jMM/jDD');
    };

    personnelForm.setFieldsValue({
      ...personnel.personalInfo,
      ...personnel.workInfo,
      hireDate: convertGregorianToPersian(personnel.workInfo.hireDate),
      birthDate: convertGregorianToPersian(personnel.personalInfo.birthDate),
      emergencyContactName: personnel.personalInfo.emergencyContact?.name,
      emergencyContactPhone: personnel.personalInfo.emergencyContact?.phone,
      emergencyContactRelation: personnel.personalInfo.emergencyContact?.relation,
      roleId: personnel.roleId
    });
    setPersonnelModalVisible(true);
  };

  const handleDeletePersonnel = async (id: string) => {
    modal.confirm({
      title: 'حذف پرسنل',
      content: 'آیا از حذف این پرسنل اطمینان دارید؟',
      okText: 'حذف',
      cancelText: 'انصراف',
      okType: 'danger',
      onOk: async () => {
        const success = await deleteMember(id);
        if (success) {
          message.success('پرسنل با موفقیت حذف شد');
        }
      }
    });
  };

  const handleViewPersonnel = (personnel: TeamMember) => {
    setSelectedPersonnel(personnel);
    setPersonnelDetailVisible(true);
  };

  // Handlers for Roles
  const handleCreateRole = () => {
    setEditingRole(null);
    roleForm.resetFields();
    setRoleModalVisible(true);
  };

  const handleEditRole = (role: EmployeeRole) => {
    setEditingRole(role);
    roleForm.setFieldsValue(role);
    setRoleModalVisible(true);
  };

  const handleDeleteRole = async (id: string) => {
    modal.confirm({
      title: 'حذف نقش',
      content: 'آیا از حذف این نقش اطمینان دارید؟',
      okText: 'حذف',
      cancelText: 'انصراف',
      okType: 'danger',
      onOk: async () => {
        const success = await deleteRole(id);
        if (success) {
          message.success('نقش با موفقیت حذف شد');
        }
      }
    });
  };

  // Role Assignment Handlers
  const handleAssignRole = (personnel: TeamMember) => {
    setSelectedPersonnelForRole(personnel);
    roleAssignForm.setFieldsValue({
      personnelId: personnel.id,
      roleId: personnel.roleId || undefined
    });
    setRoleAssignModalVisible(true);
  };

  const handleRoleAssignSubmit = async (values: any) => {
    try {
      // TODO: API call to assign role
      message.success('نقش با موفقیت تخصیص یافت');
      setRoleAssignModalVisible(false);
      fetchMembers();
    } catch (error) {
      message.error('خطا در تخصیص نقش');
    }
  };

  // Handler for bulk role assignment in tab
  const handleBulkRoleAssignment = async () => {
    if (!selectedPersonnelId || !selectedRoleId) {
      message.error('لطفاً پرسنل و نقش را انتخاب کنید');
      return;
    }

    try {
      // TODO: API call to assign role
      message.success('نقش با موفقیت تخصیص یافت');
      setSelectedPersonnelId('');
      setSelectedRoleId('');
      fetchMembers();
    } catch (error) {
      message.error('خطا در تخصیص نقش');
    }
  };

  // Department Handlers
  const handleCreateDepartment = () => {
    departmentForm.resetFields();
    setEditingDepartment(null);
    setDepartmentModalVisible(true);
  };

  const handleEditDepartment = (department: any) => {
    setEditingDepartment(department);
    departmentForm.setFieldsValue(department);
    setDepartmentModalVisible(true);
  };

  const handleDeleteDepartment = async (id: string) => {
    try {
      const success = await deleteDepartment(id);
      if (success) {
        message.success('بخش با موفقیت حذف شد');
        fetchDepartments(); // refresh list
      }
    } catch (error) {
      message.error('خطا در حذف بخش');
    }
  };

  const handleDepartmentSubmit = async (values: any) => {
    try {
      let success = false;
      
      if (editingDepartment) {
        success = await updateDepartment(editingDepartment.id, values);
        if (success) {
          message.success('بخش با موفقیت بروزرسانی شد');
        }
      } else {
        success = await createDepartment(values);
        if (success) {
          message.success('بخش جدید با موفقیت ایجاد شد');
        }
      }
      
      if (success) {
        setDepartmentModalVisible(false);
        fetchDepartments(); // refresh list
      }
    } catch (error) {
      message.error(editingDepartment ? 'خطا در بروزرسانی بخش' : 'خطا در ایجاد بخش');
    }
  };

  // Submit Handlers
  const handlePersonnelSubmit = async (values: any) => {
    try {
      // تبدیل تاریخ‌های فارسی به میلادی
      const convertPersianToGregorian = (persianDate: string): Date => {
        if (!persianDate) return new Date();
        return moment(persianDate, 'jYYYY/jMM/jDD').toDate();
      };

      const personnelData = {
        personalInfo: {
          firstName: values.firstName,
          lastName: values.lastName,
          nationalId: values.nationalId,
          email: values.email,
          phone: values.phone,
          address: values.address,
          birthDate: convertPersianToGregorian(values.birthDate),
          emergencyContact: {
            name: values.emergencyContactName,
            phone: values.emergencyContactPhone,
            relation: values.emergencyContactRelation
          }
        },
        workInfo: {
          employeeCode: values.employeeCode || `EMP-${Date.now()}`,
          department: values.department,
          position: values.position,
          hireDate: convertPersianToGregorian(values.hireDate),
          salary: values.salary,
          workType: values.workType
        },
        roleId: values.roleId,
        status: values.status || 'active',
        // Authentication data
        username: values.username,
        password: values.password
      };

      let success;
      if (editingPersonnel) {
        success = await updateMember(editingPersonnel.id, personnelData);
        if (success) message.success('اطلاعات پرسنل به‌روزرسانی شد');
      } else {
        success = await createMember(personnelData);
        if (success) {
          message.success('پرسنل جدید با موفقیت ایجاد شد');
          if (values.username) {
            message.info(`✅ حساب کاربری با نام "${values.username}" ایجاد شد`);
          }
        }
      }

      if (success) {
        setPersonnelModalVisible(false);
        personnelForm.resetFields();
      }
    } catch (error: any) {
      console.error('Personnel submit error:', error);
      
      if (error?.response?.data?.details) {
        // Show validation errors from server
        const validationErrors = error.response.data.details;
        validationErrors.forEach((err: string) => {
          message.error(err);
        });
      } else if (error?.response?.data?.error) {
        message.error(error.response.data.error);
      } else {
        message.error('خطا در ذخیره اطلاعات');
      }
    }
  };

  const handleRoleSubmit = async (values: any) => {
    try {
      const roleData = {
        name: values.name,
        department: values.department,
        description: values.description,
        permissions: values.permissions || [],
        isActive: values.isActive ?? true
      };

      let success;
      if (editingRole) {
        success = await updateRole(editingRole.id, roleData);
        if (success) message.success('نقش به‌روزرسانی شد');
      } else {
        success = await createRole(roleData);
        if (success) message.success('نقش جدید ایجاد شد');
      }

      if (success) {
        setRoleModalVisible(false);
        roleForm.resetFields();
      }
    } catch (error) {
      message.error('خطا در ذخیره نقش');
    }
  };

  // Table Columns
  const personnelColumns = [
    {
      title: 'تصویر و نام',
      key: 'nameWithAvatar',
      render: (record: TeamMember) => (
        <Space>
          <Avatar 
            src={record.personalInfo && record.personalInfo.avatar ? record.personalInfo.avatar : undefined} 
            icon={<UserOutlined />}
            size="large"
          />
          <div>
            <div>{record.personalInfo.firstName} {record.personalInfo.lastName}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.personalInfo.phone}
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: 'کد پرسنلی',
      dataIndex: ['workInfo', 'employeeCode'],
      key: 'employeeCode'
    },
    {
      title: 'بخش',
      dataIndex: ['workInfo', 'department'],
      key: 'department'
    },
    {
      title: 'نقش',
      dataIndex: 'roleId',
      key: 'role',
      render: (roleId: string) => {
        const role = roles?.find(r => r.id === roleId);
        return role ? role.name : '-';
      }
    },
    {
      title: 'وضعیت',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap = {
          'active': { color: 'green', text: 'فعال' },
          'inactive': { color: 'red', text: 'غیرفعال' },
          'on-leave': { color: 'orange', text: 'مرخصی' },
          'terminated': { color: 'red', text: 'اخراج' }
        };
        const statusInfo = statusMap[status as keyof typeof statusMap] || { color: 'default', text: status };
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      }
    },
    {
      title: 'تاریخ استخدام',
      dataIndex: ['workInfo', 'hireDate'],
      key: 'hireDate',
      render: (date: Date) => {
        if (!date) return '-';
        return moment(date).format('jYYYY/jMM/jDD');
      }
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (record: TeamMember) => (
        <Space>
          <Tooltip title="مشاهده جزئیات">
            <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewPersonnel(record)} />
          </Tooltip>
          <Tooltip title="ویرایش">
            <Button size="small" icon={<EditOutlined />} onClick={() => handleEditPersonnel(record)} />
          </Tooltip>
          <Tooltip title="حذف">
            <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeletePersonnel(record.id)} />
          </Tooltip>
        </Space>
      )
    }
  ];

  const roleColumns = [
    {
      title: 'نام نقش',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'بخش',
      dataIndex: 'department',
      key: 'department'
    },
    {
      title: 'سطح دسترسی',
      dataIndex: 'permissions',
      key: 'permissions',
      render: (permissions: string[]) => (
        <Progress 
          percent={(permissions.length / 20) * 100} 
          size="small" 
          format={() => `${permissions.length} دسترسی`}
        />
      )
    },
    {
      title: 'وضعیت',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'فعال' : 'غیرفعال'}
        </Tag>
      )
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (record: EmployeeRole) => (
        <Space>
          <Tooltip title="ویرایش">
            <Button size="small" icon={<EditOutlined />} onClick={() => handleEditRole(record)} />
          </Tooltip>
          <Tooltip title="حذف">
            <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteRole(record.id)} />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header Section */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={2} style={{ margin: 0 }}>
                  📋 مدیریت پرسنل و دسترسی‌ها
                </Title>
              </Col>
              <Col>
                <Space>
                  <Button icon={<ExportOutlined />}>Export</Button>
                  <Button icon={<ImportOutlined />}>Import</Button>
                </Space>
              </Col>
            </Row>
            
            <Divider />
            
            {/* Statistics */}
            <Row gutter={16}>
              <Col span={6}>
                <Statistic title="کل پرسنل" value={stats.totalPersonnel} prefix={<UserOutlined />} />
              </Col>
              <Col span={6}>
                <Statistic title="پرسنل فعال" value={stats.activePersonnel} prefix={<UserOutlined />} valueStyle={{ color: '#3f8600' }} />
              </Col>
              <Col span={6}>
                <Statistic title="نقش‌های فعال" value={stats.activeRoles} prefix={<SafetyCertificateOutlined />} />
              </Col>
              <Col span={6}>
                <Statistic title="در مرخصی" value={stats.onLeavePersonnel} prefix={<UserOutlined />} valueStyle={{ color: '#cf1322' }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Main Content */}
      <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
        <Col span={24}>
          <Card>
            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab}
              items={[
                // ۱. پرسنل - مهم‌ترین تب (مدیریت اصلی)
                {
                  key: 'personnel',
                  label: (
                    <span>
                      <UserOutlined />
                      مدیریت پرسنل
                      <Badge count={members?.length || 0} style={{ backgroundColor: '#52c41a', marginLeft: 8 }} />
                    </span>
                  ),
                  children: (
                    <div>
                      {/* Search and Filter Section */}
                      <Row gutter={16} style={{ marginBottom: '16px' }}>
                        <Col span={8}>
                          <Input
                            placeholder="🔍 جستجو در پرسنل..."
                            prefix={<SearchOutlined />}
                            value={personnelFilters.search}
                            onChange={(e) => setPersonnelFilters({...personnelFilters, search: e.target.value})}
                          />
                        </Col>
                        <Col span={4}>
                          <Select
                            placeholder="🏷️ فیلتر بخش"
                            style={{ width: '100%' }}
                            value={personnelFilters.department}
                            onChange={(value) => setPersonnelFilters({...personnelFilters, department: value})}
                            allowClear
                          >
                            {departments?.map(dept => (
                              <Option key={dept.id} value={dept.name}>
                                {dept.name}
                              </Option>
                            ))}
                          </Select>
                        </Col>
                        <Col span={4}>
                          <Select
                            placeholder="📊 مرتب‌سازی"
                            style={{ width: '100%' }}
                            value="name"
                          >
                            <Option value="name">نام</Option>
                            <Option value="hireDate">تاریخ استخدام</Option>
                            <Option value="department">بخش</Option>
                          </Select>
                        </Col>
                        <Col span={8}>
                          <Space>
                            <Button 
                              type="primary" 
                              icon={<UserAddOutlined />}
                              onClick={handleCreatePersonnel}
                            >
                              + استخدام
                            </Button>
                            <Button 
                              icon={<ReloadOutlined />} 
                              onClick={() => fetchMembers()}
                            >
                              بروزرسانی
                            </Button>
                          </Space>
                        </Col>
                      </Row>
                      
                      <Table
                        columns={personnelColumns}
                        dataSource={members || []}
                        rowKey="id"
                        loading={loading}
                        pagination={{ 
                          pageSize: 10,
                          showSizeChanger: true,
                          showQuickJumper: true,
                          showTotal: (total) => `مجموع ${total} پرسنل`
                        }}
                      />
                    </div>
                  )
                },
                // ۲. نقش‌ها - مدیریت دسترسی‌ها  
                {
                  key: 'roles',
                  label: (
                    <span>
                      <SafetyCertificateOutlined />
                      نقش‌ها و دسترسی‌ها
                      <Badge count={roles?.length || 0} style={{ backgroundColor: '#1890ff', marginLeft: 8 }} />
                    </span>
                  ),
                  children: (
                    <div>
                      {/* Search Section */}
                      <Row gutter={16} style={{ marginBottom: '16px' }}>
                        <Col span={12}>
                          <Input
                            placeholder="🔍 جستجو در نقش‌ها..."
                            prefix={<SearchOutlined />}
                          />
                        </Col>
                        <Col span={4}>
                          <Select
                            placeholder="📊 مرتب‌سازی"
                            style={{ width: '100%' }}
                            value="name"
                          >
                            <Option value="name">نام نقش</Option>
                            <Option value="department">بخش</Option>
                            <Option value="level">سطح دسترسی</Option>
                          </Select>
                        </Col>
                        <Col span={8}>
                          <Space>
                            <Button 
                              type="primary" 
                              icon={<PlusOutlined />}
                              onClick={handleCreateRole}
                            >
                              + تعریف نقش
                            </Button>
                            <Button 
                              icon={<ReloadOutlined />} 
                              onClick={() => fetchRoles()}
                            >
                              بروزرسانی
                            </Button>
                          </Space>
                        </Col>
                      </Row>
                      
                      <Table
                        columns={roleColumns}
                        dataSource={roles || []}
                        rowKey="id"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                      />
                    </div>
                  )
                },
                // ۳. تخصیص نقش - اتصال پرسنل به نقش‌ها
                {
                  key: 'assignments',
                  label: (
                    <span>
                      <SettingOutlined />
                      تخصیص نقش به پرسنل
                    </span>
                  ),
                  children: (
                    <div>
                      <Card title="تخصیص نقش جدید" style={{ marginBottom: '16px' }}>
                        <Row gutter={16}>
                          <Col span={8}>
                            <Select
                              placeholder="انتخاب پرسنل"
                              style={{ width: '100%' }}
                              showSearch
                              optionFilterProp="children"
                              value={selectedPersonnelId}
                              onChange={setSelectedPersonnelId}
                            >
                              {members.map(member => (
                                <Option key={member.id} value={member.id}>
                                  {member.personalInfo?.firstName || 'نام نامشخص'} {member.personalInfo?.lastName || ''}
                                </Option>
                              ))}
                            </Select>
                          </Col>
                          <Col span={8}>
                            <Select
                              placeholder="انتخاب نقش"
                              style={{ width: '100%' }}
                              value={selectedRoleId}
                              onChange={setSelectedRoleId}
                            >
                              {roles?.map(role => (
                                <Option key={role.id} value={role.id}>
                                  {role.name}
                                </Option>
                              )) || []}
                            </Select>
                          </Col>
                          <Col span={8}>
                            <Button 
                              type="primary" 
                              block
                              loading={loading}
                              onClick={handleBulkRoleAssignment}
                            >
                              تخصیص نقش
                            </Button>
                          </Col>
                        </Row>
                      </Card>

                      <Table
                        columns={[
                          {
                            title: 'پرسنل',
                            key: 'personnel',
                            render: (record: TeamMember) => (
                              <Space>
                                <Avatar src={record.personalInfo.avatar} icon={<UserOutlined />} />
                                {record.personalInfo.firstName} {record.personalInfo.lastName}
                              </Space>
                            )
                          },
                          {
                            title: 'نقش فعلی',
                            dataIndex: 'roleId',
                            key: 'role',
                            render: (roleId: string) => {
                              const role = roles?.find(r => r.id === roleId);
                              return role ? role.name : '-';
                            }
                          },
                          {
                            title: 'بخش',
                            dataIndex: ['workInfo', 'department'],
                            key: 'department'
                          },
                          {
                            title: 'تاریخ تخصیص',
                            dataIndex: ['workInfo', 'hireDate'],
                            key: 'assignDate',
                            render: (date: Date) => {
                              if (!date) return '-';
                              return moment(date).format('jYYYY/jMM/jDD');
                            }
                          },
                          {
                            title: 'وضعیت',
                            dataIndex: 'status',
                            key: 'status',
                            render: (status: string) => (
                              <Tag color={status === 'active' ? 'green' : 'red'}>
                                {status === 'active' ? 'فعال' : 'غیرفعال'}
                              </Tag>
                            )
                          },
                          {
                            title: 'عملیات',
                            key: 'actions',
                            render: (record: TeamMember) => (
                              <Space>
                                <Button 
                                  size="small"
                                  type="primary"
                                  icon={<SettingOutlined />}
                                  onClick={() => handleAssignRole(record)}
                                >
                                  {record.roleId ? 'تغییر نقش' : 'تخصیص نقش'}
                                </Button>
                              </Space>
                            )
                          }
                        ]}
                        dataSource={members || []}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                      />
                    </div>
                  )
                },
                // ۴. مدیریت بخش‌ها - سازمان‌دهی ساختاری
                {
                  key: 'departments',
                  label: (
                    <span>
                      <BankOutlined />
                      مدیریت بخش‌ها
                    </span>
                  ),
                  children: (
                    <div>
                      {/* Search Section */}
                      <Row gutter={16} style={{ marginBottom: '16px' }}>
                        <Col span={8}>
                          <Input
                            placeholder="🔍 جستجو در بخش‌ها..."
                            prefix={<SearchOutlined />}
                          />
                        </Col>
                        <Col span={8}>
                          <Select
                            placeholder="📊 وضعیت"
                            style={{ width: '100%' }}
                          >
                            <Option value="all">همه</Option>
                            <Option value="active">فعال</Option>
                            <Option value="inactive">غیرفعال</Option>
                          </Select>
                        </Col>
                        <Col span={8}>
                          <Space>
                            <Button 
                              type="primary" 
                              icon={<PlusOutlined />}
                              onClick={handleCreateDepartment}
                            >
                              + بخش جدید
                            </Button>
                            <Button 
                              icon={<ReloadOutlined />} 
                              onClick={fetchDepartments}
                            >
                              تازه‌سازی
                            </Button>
                          </Space>
                        </Col>
                      </Row>

                      <Table
                        columns={[
                          {
                            title: 'نام بخش',
                            dataIndex: 'name',
                            key: 'name'
                          },
                          {
                            title: 'توضیحات',
                            dataIndex: 'description',
                            key: 'description'
                          },
                          {
                            title: 'وضعیت',
                            dataIndex: 'isActive',
                            key: 'isActive',
                            render: (isActive: boolean) => (
                              <Tag color={isActive ? 'green' : 'red'}>
                                {isActive ? 'فعال' : 'غیرفعال'}
                              </Tag>
                            )
                          },
                          {
                            title: 'تاریخ ایجاد',
                            dataIndex: 'createdAt',
                            key: 'createdAt',
                            render: (date: Date) => {
                              if (!date) return '-';
                              return moment(date).format('jYYYY/jMM/jDD');
                            }
                          },
                          {
                            title: 'عملیات',
                            key: 'actions',
                            render: (_, record) => (
                              <Space>
                                <Button 
                                  size="small" 
                                  icon={<EditOutlined />}
                                  onClick={() => handleEditDepartment(record)}
                                >
                                  ویرایش
                                </Button>
                                <Button 
                                  size="small" 
                                  danger 
                                  icon={<DeleteOutlined />}
                                  onClick={() => {
                                    Modal.confirm({
                                      title: 'حذف بخش',
                                      content: `آیا از حذف بخش "${record.name}" اطمینان دارید؟`,
                                      okText: 'حذف',
                                      cancelText: 'انصراف',
                                      okType: 'danger',
                                      onOk: () => handleDeleteDepartment(record.id)
                                    });
                                  }}
                                >
                                  حذف
                                </Button>
                              </Space>
                            )
                          }
                        ]}
                        dataSource={departments || []}
                        rowKey="id"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                      />
                    </div>
                  )
                }
              ]}
            />
          </Card>
        </Col>
      </Row>

      {/* Personnel Modal */}
      <Modal
        title={editingPersonnel ? 'ویرایش پرسنل' : 'استخدام پرسنل جدید'}
        open={personnelModalVisible}
        onCancel={() => setPersonnelModalVisible(false)}
        width={1000}
        footer={null}
      >
        <Form
          form={personnelForm}
          layout="vertical"
          onFinish={handlePersonnelSubmit}
        >
          <Title level={4}>بخش 1: اطلاعات شخصی</Title>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="نام" name="firstName" rules={[{ required: true, message: 'نام الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="نام خانوادگی" name="lastName" rules={[{ required: true, message: 'نام خانوادگی الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="کد ملی" name="nationalId" rules={[{ required: true, message: 'کد ملی الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="تاریخ تولد" name="birthDate" rules={[{ required: true, message: 'تاریخ تولد الزامی است' }]}>
                <FormCalendar
                  language="fa"
                  className="w-full"
                  showAsInput={true}
                  placeholder="انتخاب تاریخ تولد"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="شماره موبایل" name="phone" rules={[{ required: true, message: 'شماره موبایل الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="ایمیل" name="email">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="آدرس" name="address" rules={[{ required: true, message: 'آدرس الزامی است' }]}>
                <TextArea rows={2} />
              </Form.Item>
            </Col>
          </Row>

          <Title level={5}>تماس اضطراری</Title>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="نام" name="emergencyContactName" rules={[{ required: true, message: 'نام تماس اضطراری الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="شماره تلفن" name="emergencyContactPhone" rules={[{ required: true, message: 'شماره تماس اضطراری الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="نسبت" name="emergencyContactRelation" rules={[{ required: true, message: 'نسبت الزامی است' }]}>
                <Select>
                  <Option value="پدر">پدر</Option>
                  <Option value="مادر">مادر</Option>
                  <Option value="همسر">همسر</Option>
                  <Option value="برادر">برادر</Option>
                  <Option value="خواهر">خواهر</Option>
                  <Option value="سایر">سایر</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Title level={4}>بخش 2: اطلاعات شغلی</Title>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="کد پرسنلی" name="employeeCode">
                <Input placeholder="خودکار تولید می‌شود" disabled={!editingPersonnel} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="بخش" name="department" rules={[{ required: true, message: 'بخش الزامی است' }]}>
                <Select placeholder="بخش را انتخاب کنید">
                  {departments?.map(dept => (
                    <Option key={dept.id} value={dept.name}>
                      {dept.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="سمت" name="position" rules={[{ required: true, message: 'سمت الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="تاریخ استخدام" name="hireDate" rules={[{ required: true, message: 'تاریخ استخدام الزامی است' }]}>
                <FormCalendar
                  language="fa"
                  className="w-full"
                  showAsInput={true}
                  placeholder="انتخاب تاریخ استخدام"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="حقوق پایه" name="salary">
                <Input type="number" suffix="تومان" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="نوع قرارداد" name="workType" rules={[{ required: true, message: 'نوع قرارداد الزامی است' }]}>
                <Select>
                  <Option value="full-time">تمام وقت</Option>
                  <Option value="part-time">پاره وقت</Option>
                  <Option value="contract">قراردادی</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="نقش" name="roleId" rules={[{ required: true, message: 'نقش الزامی است' }]}>
                <Select>
                  {roles?.map(role => (
                    <Option key={role.id} value={role.id}>
                      {role.name}
                    </Option>
                  )) || []}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="وضعیت" name="status" initialValue="active">
                <Select>
                  <Option value="active">فعال</Option>
                  <Option value="inactive">غیرفعال</Option>
                  <Option value="on-leave">مرخصی</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Title level={4}>بخش 3: اطلاعات ورود به سیستم</Title>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label="نام کاربری" 
                name="username" 
                rules={[
                  { required: true, message: 'نام کاربری الزامی است' },
                  { min: 3, message: 'نام کاربری باید حداقل 3 کاراکتر باشد' }
                ]}
              >
                <Input placeholder="نام کاربری برای ورود به سیستم" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label="رمز عبور" 
                name="password" 
                rules={[
                  { required: !editingPersonnel, message: 'رمز عبور الزامی است' },
                  { min: 6, message: 'رمز عبور باید حداقل 6 کاراکتر باشد' }
                ]}
              >
                <Input.Password placeholder={editingPersonnel ? "برای تغییر رمز عبور وارد کنید" : "رمز عبور"} />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Title level={4}>بخش 4: آپلود مدارک</Title>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="تصویر کارت ملی">
                <Upload>
                  <Button icon={<UploadOutlined />}>انتخاب فایل</Button>
                </Upload>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="عکس پرسنلی">
                <Upload>
                  <Button icon={<UploadOutlined />}>انتخاب فایل</Button>
                </Upload>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="رزومه">
                <Upload>
                  <Button icon={<UploadOutlined />}>انتخاب فایل</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col span={24}>
              <Space style={{ float: 'right' }}>
                <Button onClick={() => setPersonnelModalVisible(false)}>
                  انصراف
                </Button>
                <Button type="primary" htmlType="submit" loading={loading}>
                  {editingPersonnel ? 'به‌روزرسانی' : 'ثبت'}
                </Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Role Modal */}
      <Modal
        title={editingRole ? 'ویرایش نقش' : 'تعریف نقش جدید'}
        open={roleModalVisible}
        onCancel={() => setRoleModalVisible(false)}
        width={1200}
        footer={null}
      >
        <Form
          form={roleForm}
          layout="vertical"
          onFinish={handleRoleSubmit}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="نام نقش" name="name" rules={[{ required: true, message: 'نام نقش الزامی است' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="بخش" name="department" rules={[{ required: true, message: 'بخش الزامی است' }]}>
                <Select placeholder="بخش را انتخاب کنید">
                  {departments?.map(dept => (
                    <Option key={dept.id} value={dept.name}>
                      {dept.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={20}>
              <Form.Item label="توضیحات" name="description">
                <TextArea rows={3} />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item label="وضعیت" name="isActive" valuePropName="checked">
                <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" defaultChecked />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Title level={4}>🔐 سیستم دسترسی‌ها (Permissions Matrix)</Title>
          <Form.Item name="permissions">
            <Checkbox.Group style={{ width: '100%' }}>
              {PERMISSION_CATEGORIES.map(category => (
                <div key={category.id} style={{ marginBottom: '16px' }}>
                  <Title level={5}>{category.name}</Title>
                  <Row gutter={[16, 8]}>
                    {category.permissions.map(permission => (
                      <Col span={12} key={permission.id}>
                        <Checkbox value={permission.id}>
                          {permission.name}
                        </Checkbox>
                      </Col>
                    ))}
                  </Row>
                </div>
              ))}
            </Checkbox.Group>
          </Form.Item>

          <Row>
            <Col span={24}>
              <Space style={{ float: 'right' }}>
                <Button onClick={() => setRoleModalVisible(false)}>
                  انصراف
                </Button>
                <Button type="primary" htmlType="submit" loading={loading}>
                  {editingRole ? 'به‌روزرسانی' : 'ثبت'}
                </Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Personnel Detail Drawer */}
      <Drawer
        title="جزئیات پرسنل"
        placement="left"
        onClose={() => setPersonnelDetailVisible(false)}
        open={personnelDetailVisible}
        width={600}
      >
        {selectedPersonnel && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Card title="اطلاعات شخصی" size="small">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="نام و نام خانوادگی">
                  {selectedPersonnel.personalInfo.firstName} {selectedPersonnel.personalInfo.lastName}
                </Descriptions.Item>
                <Descriptions.Item label="کد ملی">
                  {selectedPersonnel.personalInfo.nationalId}
                </Descriptions.Item>
                <Descriptions.Item label="تلفن">
                  {selectedPersonnel.personalInfo.phone}
                </Descriptions.Item>
                <Descriptions.Item label="ایمیل">
                  {selectedPersonnel.personalInfo.email || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="آدرس">
                  {selectedPersonnel.personalInfo.address || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="اطلاعات شغلی" size="small">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="کد پرسنلی">
                  {selectedPersonnel.workInfo.employeeCode}
                </Descriptions.Item>
                <Descriptions.Item label="بخش">
                  {selectedPersonnel.workInfo.department}
                </Descriptions.Item>
                <Descriptions.Item label="سمت">
                  {selectedPersonnel.workInfo.position}
                </Descriptions.Item>
                <Descriptions.Item label="نقش">
                  {(() => {
                    const role = roles?.find(r => r.id === selectedPersonnel.roleId);
                    return role ? role.name : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item label="تاریخ استخدام">
                  {selectedPersonnel.workInfo.hireDate ? moment(selectedPersonnel.workInfo.hireDate).format('jYYYY/jMM/jDD') : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="نوع قرارداد">
                  {selectedPersonnel.workInfo.workType}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            {selectedPersonnel.personalInfo.emergencyContact && (
              <Card title="تماس اضطراری" size="small">
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="نام">
                    {selectedPersonnel.personalInfo.emergencyContact.name}
                  </Descriptions.Item>
                  <Descriptions.Item label="تلفن">
                    {selectedPersonnel.personalInfo.emergencyContact.phone}
                  </Descriptions.Item>
                  <Descriptions.Item label="نسبت">
                    {selectedPersonnel.personalInfo.emergencyContact.relation}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            )}
          </Space>
        )}
      </Drawer>

      {/* Role Assignment Modal */}
      <Modal
        title="تخصیص نقش"
        open={roleAssignModalVisible}
        onCancel={() => setRoleAssignModalVisible(false)}
        width={600}
        footer={null}
      >
        <Form
          form={roleAssignForm}
          layout="vertical"
          onFinish={handleRoleAssignSubmit}
        >
          <Form.Item label="پرسنل" name="personnelId">
            <Input disabled value={selectedPersonnelForRole ? `${selectedPersonnelForRole.personalInfo?.firstName} ${selectedPersonnelForRole.personalInfo?.lastName}` : ''} />
          </Form.Item>
          
          <Form.Item 
            label="انتخاب نقش" 
            name="roleId" 
            rules={[{ required: true, message: 'انتخاب نقش الزامی است' }]}
          >
            <Select 
              placeholder="نقش مورد نظر را انتخاب کنید"
              showSearch
              optionFilterProp="children"
            >
              {roles?.map(role => (
                <Option key={role.id} value={role.id}>
                  <div>
                    <strong>{role.name}</strong>
                    <br />
                    <small style={{ color: '#666' }}>{role.description}</small>
                  </div>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'left' }}>
            <Space>
              <Button onClick={() => setRoleAssignModalVisible(false)}>
                انصراف
              </Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                تخصیص نقش
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Department Modal */}
      <Modal
        title={editingDepartment ? 'ویرایش بخش' : 'ایجاد بخش جدید'}
        open={departmentModalVisible}
        onCancel={() => setDepartmentModalVisible(false)}
        width={600}
        footer={[
          <Button key="cancel" onClick={() => setDepartmentModalVisible(false)}>
            انصراف
          </Button>,
          <Button 
            key="submit" 
            type="primary" 
            loading={loading}
            onClick={() => departmentForm.submit()}
          >
            {editingDepartment ? 'بروزرسانی بخش' : 'ایجاد بخش'}
          </Button>
        ]}
      >
        <Form
          form={departmentForm}
          layout="vertical"
          onFinish={handleDepartmentSubmit}
        >
          <Form.Item 
            label="نام بخش" 
            name="name" 
            rules={[{ required: true, message: 'نام بخش الزامی است' }]}
          >
            <Input placeholder="مثال: آشپزخانه، صندوق، مدیریت" />
          </Form.Item>
          
          <Form.Item label="توضیحات" name="description">
            <TextArea rows={3} placeholder="توضیح مختصری در مورد این بخش" />
          </Form.Item>

          <Form.Item label="مدیر بخش" name="managerId">
            <Select 
              placeholder="انتخاب مدیر بخش (اختیاری)"
              allowClear
              showSearch
              optionFilterProp="children"
            >
              {members?.map(member => (
                <Option key={member.id} value={member.id}>
                  {member.personalInfo?.firstName} {member.personalInfo?.lastName} - {member.workInfo?.position}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="وضعیت" name="isActive" valuePropName="checked" initialValue={true}>
            <Switch checkedChildren="فعال" unCheckedChildren="غیرفعال" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

// Wrapper component with App provider
function TeamManagementPageWrapper() {
  return (
    <App>
      <TeamManagementPage />
    </App>
  );
}

export { TeamManagementPageWrapper as default };
