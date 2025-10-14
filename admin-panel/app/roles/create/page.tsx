'use client';

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Space, 
  Modal, 
  Form, 
  Input, 
  message, 
  Row,
  Col,
  Checkbox,
  Divider,
  Typography,
  Tag,
  Alert,
  Collapse
} from 'antd';
import { 
  PlusOutlined, 
  SettingOutlined,
  UserOutlined,
  CheckSquareOutlined,
  MinusSquareOutlined
} from '@ant-design/icons';
import { UserRole, Permission, DEFAULT_PERMISSIONS, PermissionCategory } from '@/types/auth';

const { Title, Text } = Typography;
const { Panel } = Collapse;

// تعریف دسترسی‌های هر بخش با توضیحات دقیق
const PERMISSION_SECTIONS = {
  dashboard: {
    title: 'داشبورد و آمار',
    icon: '📊',
    permissions: [
      { name: 'dashboard:view', description: 'مشاهده داشبورد کلی' },
      { name: 'dashboard:sales_stats', description: 'مشاهده آمار فروش' },
      { name: 'dashboard:financial_stats', description: 'مشاهده آمار مالی' },
      { name: 'dashboard:export_reports', description: 'Export گزارشات' }
    ]
  },
  order_management: {
    title: 'مدیریت سفارشات',
    icon: '🛒',
    permissions: [
      { name: 'orders:view_list', description: 'مشاهده لیست سفارشات' },
      { name: 'orders:create', description: 'ایجاد سفارش جدید' },
      { name: 'orders:edit', description: 'ویرایش سفارش' },
      { name: 'orders:cancel', description: 'لغو سفارش' },
      { name: 'orders:view_customer', description: 'مشاهده جزئیات مشتری' },
      { name: 'orders:view_history', description: 'مشاهده تاریخچه سفارشات' },
      { name: 'orders:change_status', description: 'تغییر وضعیت سفارش' },
      { name: 'orders:view_details', description: 'مشاهده جزئیات کامل سفارش' }
    ]
  },
  cashier_management: {
    title: 'صندوق و پرداخت',
    icon: '💰',
    permissions: [
      { name: 'cashier:access', description: 'دسترسی به صندوق' },
      { name: 'cashier:process_payment', description: 'پردازش پرداخت' },
      { name: 'cashier:issue_invoice', description: 'صدور فاکتور' },
      { name: 'cashier:daily_stats', description: 'آمار روزانه صندوق' },
      { name: 'cashier:manage_discounts', description: 'مدیریت تخفیفات' },
      { name: 'cashier:refund', description: 'بازگشت پول' },
      { name: 'cashier:cash_register', description: 'مدیریت درج صندوق' }
    ]
  },
  kitchen_management: {
    title: 'آشپزخانه',
    icon: '🍳',
    permissions: [
      { name: 'kitchen:view_orders', description: 'مشاهده سفارشات آشپزخانه' },
      { name: 'kitchen:change_food_status', description: 'تغییر وضعیت غذا' },
      { name: 'kitchen:manage_queue', description: 'مدیریت صف آشپزخانه' },
      { name: 'kitchen:view_inventory', description: 'مشاهده inventory مواد اولیه' },
      { name: 'kitchen:recipe_access', description: 'دسترسی به دستور پخت' },
      { name: 'kitchen:timing_control', description: 'کنترل زمان‌بندی' }
    ]
  },
  customer_management: {
    title: 'مدیریت مشتریان',
    icon: '👥',
    permissions: [
      { name: 'customers:view_list', description: 'مشاهده لیست مشتریان' },
      { name: 'customers:create', description: 'ایجاد مشتری جدید' },
      { name: 'customers:edit', description: 'ویرایش اطلاعات مشتری' },
      { name: 'customers:view_history', description: 'مشاهده تاریخچه سفارشات' },
      { name: 'customers:loyalty_program', description: 'مدیریت برنامه وفاداری' },
      { name: 'customers:delete', description: 'حذف مشتری' },
      { name: 'customers:export', description: 'خروجی لیست مشتریان' }
    ]
  },
  menu_management: {
    title: 'مدیریت منو',
    icon: '🍽️',
    permissions: [
      { name: 'menu:view', description: 'مشاهده منو' },
      { name: 'menu:add_item', description: 'اضافه کردن غذا' },
      { name: 'menu:edit_prices', description: 'ویرایش قیمت‌ها' },
      { name: 'menu:manage_categories', description: 'مدیریت دسته‌بندی‌ها' },
      { name: 'menu:set_availability', description: 'تنظیم موجودی' },
      { name: 'menu:delete_item', description: 'حذف آیتم منو' },
      { name: 'menu:upload_images', description: 'آپلود تصاویر غذا' }
    ]
  },
  delivery_management: {
    title: 'تحویل',
    icon: '🚚',
    permissions: [
      { name: 'delivery:view_orders', description: 'مشاهده سفارشات تحویل' },
      { name: 'delivery:assign_driver', description: 'تخصیص پیک' },
      { name: 'delivery:track_orders', description: 'ردیابی سفارشات' },
      { name: 'delivery:update_status', description: 'به‌روزرسانی وضعیت تحویل' },
      { name: 'delivery:manage_zones', description: 'مدیریت مناطق تحویل' },
      { name: 'delivery:view_reports', description: 'گزارشات تحویل' }
    ]
  },
  reservation_management: {
    title: 'رزرو',
    icon: '📅',
    permissions: [
      { name: 'reservation:view', description: 'مشاهده رزروها' },
      { name: 'reservation:create', description: 'ایجاد رزرو جدید' },
      { name: 'reservation:edit', description: 'ویرایش رزرو' },
      { name: 'reservation:cancel', description: 'لغو رزرو' },
      { name: 'reservation:check_availability', description: 'بررسی موجودی میز' },
      { name: 'reservation:manage_schedule', description: 'مدیریت برنامه رزرو' }
    ]
  },
  table_management: {
    title: 'میزها',
    icon: '🪑',
    permissions: [
      { name: 'tables:view', description: 'مشاهده میزها' },
      { name: 'tables:assign', description: 'تخصیص میز' },
      { name: 'tables:manage_layout', description: 'مدیریت چیدمان میز' },
      { name: 'tables:set_capacity', description: 'تنظیم ظرفیت میز' },
      { name: 'tables:view_status', description: 'مشاهده وضعیت میزها' },
      { name: 'tables:clean_status', description: 'وضعیت تمیزکاری میز' }
    ]
  },
  inventory_management: {
    title: 'انبار',
    icon: '📦',
    permissions: [
      { name: 'inventory:view', description: 'مشاهده موجودی انبار' },
      { name: 'inventory:add_stock', description: 'اضافه کردن موجودی' },
      { name: 'inventory:update_stock', description: 'به‌روزرسانی موجودی' },
      { name: 'inventory:low_stock_alerts', description: 'هشدار کمبود موجودی' },
      { name: 'inventory:purchase_orders', description: 'سفارش خرید' },
      { name: 'inventory:reports', description: 'گزارشات انبار' },
      { name: 'inventory:waste_management', description: 'مدیریت ضایعات' }
    ]
  },
  staff_management: {
    title: 'مدیریت تیم',
    icon: '👨‍💼',
    permissions: [
      { name: 'staff:view', description: 'مشاهده لیست کارکنان' },
      { name: 'staff:create', description: 'اضافه کردن کارمند' },
      { name: 'staff:edit', description: 'ویرایش اطلاعات کارمند' },
      { name: 'staff:delete', description: 'حذف کارمند' },
      { name: 'staff:assign_role', description: 'تخصیص نقش' },
      { name: 'staff:view_performance', description: 'مشاهده عملکرد' },
      { name: 'staff:manage_schedule', description: 'مدیریت شیفت‌ها' }
    ]
  },
  loyalty_management: {
    title: 'باشگاه مشتریان',
    icon: '🎁',
    permissions: [
      { name: 'loyalty:view_members', description: 'مشاهده اعضای باشگاه' },
      { name: 'loyalty:manage_points', description: 'مدیریت امتیازات' },
      { name: 'loyalty:create_rewards', description: 'ایجاد جوایز' },
      { name: 'loyalty:view_reports', description: 'گزارشات وفاداری' },
      { name: 'loyalty:send_notifications', description: 'ارسال اطلاعیه' },
      { name: 'loyalty:manage_tiers', description: 'مدیریت سطوح عضویت' }
    ]
  },
  marketing_management: {
    title: 'بازاریابی',
    icon: '📢',
    permissions: [
      { name: 'marketing:view_campaigns', description: 'مشاهده کمپین‌ها' },
      { name: 'marketing:create_campaign', description: 'ایجاد کمپین' },
      { name: 'marketing:send_sms', description: 'ارسال پیامک تبلیغاتی' },
      { name: 'marketing:send_email', description: 'ارسال ایمیل تبلیغاتی' },
      { name: 'marketing:social_media', description: 'مدیریت شبکه‌های اجتماعی' },
      { name: 'marketing:analytics', description: 'آنالیز کمپین‌ها' }
    ]
  },
  analytics: {
    title: 'آنالیتیکس',
    icon: '📊',
    permissions: [
      { name: 'analytics:sales_reports', description: 'گزارشات فروش' },
      { name: 'analytics:customer_insights', description: 'تحلیل رفتار مشتری' },
      { name: 'analytics:financial_reports', description: 'گزارشات مالی' },
      { name: 'analytics:performance_metrics', description: 'معیارهای عملکرد' },
      { name: 'analytics:export_data', description: 'خروجی داده‌ها' },
      { name: 'analytics:custom_reports', description: 'گزارشات سفارشی' }
    ]
  },
  integrations_management: {
    title: 'یکپارچه‌سازی',
    icon: '🔗',
    permissions: [
      { name: 'integrations:view', description: 'مشاهده تنظیمات یکپارچه‌سازی' },
      { name: 'integrations:pos_systems', description: 'اتصال سیستم‌های POS' },
      { name: 'integrations:payment_gateways', description: 'درگاه‌های پرداخت' },
      { name: 'integrations:delivery_services', description: 'سرویس‌های تحویل' },
      { name: 'integrations:accounting', description: 'سیستم‌های حسابداری' },
      { name: 'integrations:api_management', description: 'مدیریت API' }
    ]
  },
  ai_management: {
    title: 'هوش مصنوعی',
    icon: '🤖',
    permissions: [
      { name: 'ai:view_insights', description: 'مشاهده بینش‌های AI' },
      { name: 'ai:recommendation_engine', description: 'موتور پیشنهاد' },
      { name: 'ai:demand_forecasting', description: 'پیش‌بینی تقاضا' },
      { name: 'ai:chatbot_management', description: 'مدیریت چت‌بات' },
      { name: 'ai:training_data', description: 'مدیریت داده‌های آموزش' },
      { name: 'ai:model_configuration', description: 'تنظیم مدل‌های AI' }
    ]
  },
  // security_management: {
  //   title: 'امنیت',
  //   icon: '🛡️',
  //   permissions: [
  //     { name: 'security:view_logs', description: 'مشاهده لاگ‌های امنیتی' },
  //     { name: 'security:user_sessions', description: 'مدیریت نشست‌های کاربری' },
  //     { name: 'security:access_control', description: 'کنترل دسترسی' },
  //     { name: 'security:backup_management', description: 'مدیریت پشتیبان‌گیری' },
  //     { name: 'security:audit_trails', description: 'رد اجرای عملیات' },
  //     { name: 'security:threat_detection', description: 'تشخیص تهدیدات' }
  //   ]
  // }, // حذف شد
  support_management: {
    title: 'پشتیبانی',
    icon: '🎧',
    permissions: [
      { name: 'support:view_tickets', description: 'مشاهده تیکت‌های پشتیبانی' },
      { name: 'support:create_ticket', description: 'ایجاد تیکت جدید' },
      { name: 'support:respond_tickets', description: 'پاسخ به تیکت‌ها' },
      { name: 'support:manage_faq', description: 'مدیریت سوالات متداول' },
      { name: 'support:live_chat', description: 'چت آنلاین' },
      { name: 'support:training_materials', description: 'مواد آموزشی' }
    ]
  },
  system_admin: {
    title: 'تنظیمات سیستم',
    icon: '⚙️',
    permissions: [
      { name: 'settings:general', description: 'تنظیمات عمومی' },
      { name: 'settings:restaurant_info', description: 'اطلاعات رستوران' },
      { name: 'settings:payment_methods', description: 'روش‌های پرداخت' },
      { name: 'settings:notifications', description: 'تنظیمات اطلاع‌رسانی' },
      { name: 'settings:tax_settings', description: 'تنظیمات مالیاتی' },
      { name: 'roles:manage', description: 'مدیریت نقش‌ها و دسترسی‌ها' },
      { name: 'system:maintenance', description: 'حالت تعمیر و نگهداری' }
    ]
  }
};

interface CreateRoleFormData {
  name: string;
  displayName: string;
  description: string;
  permissions: string[];
}

export default function CreateRolePage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [sectionSelectAll, setSectionSelectAll] = useState<Record<string, boolean>>({});

  // بررسی اینکه آیا همه دسترسی‌های یک بخش انتخاب شده‌اند
  const isSectionAllSelected = (sectionKey: string): boolean => {
    const sectionPermissions = PERMISSION_SECTIONS[sectionKey]?.permissions?.map(p => p.name) || [];
    return sectionPermissions.every(permission => selectedPermissions.includes(permission));
  };

  // بررسی اینکه آیا برخی از دسترسی‌های یک بخش انتخاب شده‌اند
  const isSectionPartialSelected = (sectionKey: string): boolean => {
    const sectionPermissions = PERMISSION_SECTIONS[sectionKey]?.permissions?.map(p => p.name) || [];
    return sectionPermissions.some(permission => selectedPermissions.includes(permission)) &&
           !sectionPermissions.every(permission => selectedPermissions.includes(permission));
  };

  // انتخاب/عدم انتخاب همه دسترسی‌های یک بخش
  const handleSectionSelectAll = (sectionKey: string, checked: boolean) => {
    const sectionPermissions = PERMISSION_SECTIONS[sectionKey]?.permissions?.map(p => p.name) || [];
    
    if (checked) {
      // اضافه کردن همه دسترسی‌های این بخش
      setSelectedPermissions(prev => [...new Set([...prev, ...sectionPermissions])]);
    } else {
      // حذف همه دسترسی‌های این بخش
      setSelectedPermissions(prev => prev.filter(p => !sectionPermissions.includes(p)));
    }
  };

  // انتخاب/عدم انتخاب یک دسترسی خاص
  const handlePermissionChange = (permission: string, checked: boolean) => {
    if (checked) {
      setSelectedPermissions(prev => [...prev, permission]);
    } else {
      setSelectedPermissions(prev => prev.filter(p => p !== permission));
    }
  };

  // پیدا کردن جزئیات دسترسی
  const getPermissionDetails = (permissionName: string): Permission | undefined => {
    return DEFAULT_PERMISSIONS.find(p => p.name === permissionName);
  };

  // ذخیره نقش جدید
  const handleSubmit = async (values: CreateRoleFormData) => {
    try {
      setLoading(true);
      
      const roleData = {
        ...values,
        permissions: selectedPermissions,
        level: 4, // سطح پیش‌فرض
        isActive: true
      };

      // در اینجا باید API برای ذخیره نقش فراخوانی شود
      console.log('Creating role:', roleData);
      
      message.success('نقش جدید با موفقیت ایجاد شد');
      form.resetFields();
      setSelectedPermissions([]);
      
    } catch (error) {
      message.error('خطا در ایجاد نقش');
      console.error('Error creating role:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: '24px' }}>
          <Title level={2}>
            <UserOutlined style={{ marginRight: '8px' }} />
            تعریف نقش جدید
          </Title>
          <Text type="secondary">
            برای ایجاد نقش جدید، نام و توضیحات آن را وارد کرده و دسترسی‌های مورد نظر را انتخاب کنید.
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{ maxWidth: '100%' }}
        >
          {/* اطلاعات پایه نقش */}
          <Card title="اطلاعات پایه" style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Form.Item
                  name="name"
                  label="نام سیستمی نقش"
                  rules={[{ required: true, message: 'نام نقش الزامی است' }]}
                >
                  <Input placeholder="مثال: branch_manager" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  name="displayName"
                  label="نام نمایشی"
                  rules={[{ required: true, message: 'نام نمایشی الزامی است' }]}
                >
                  <Input placeholder="مثال: مدیر شعبه" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  name="description"
                  label="توضیحات"
                  rules={[{ required: true, message: 'توضیحات الزامی است' }]}
                >
                  <Input placeholder="توضیح مختصری از این نقش" />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* انتخاب دسترسی‌ها */}
          <Card title="تعیین دسترسی‌ها" style={{ marginBottom: '24px' }}>
            <Alert
              message="راهنما"
              description="برای هر بخش می‌توانید با استفاده از گزینه 'انتخاب همه' تمام دسترسی‌های آن بخش را به صورت یکجا انتخاب یا لغو انتخاب کنید."
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />

            <div style={{ marginBottom: '16px' }}>
              <Text strong>تعداد دسترسی‌های انتخاب شده: </Text>
              <Tag color="blue">{selectedPermissions.length}</Tag>
            </div>

            <Collapse accordion>
              {Object.entries(PERMISSION_SECTIONS).map(([sectionKey, section]) => {
                const isAllSelected = isSectionAllSelected(sectionKey);
                const isPartialSelected = isSectionPartialSelected(sectionKey);
                
                return (
                  <Panel
                    key={sectionKey}
                    header={
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <Space>
                          <span style={{ fontSize: '18px' }}>{section.icon}</span>
                          <Text strong>{section.title}</Text>
                          <Tag color={isAllSelected ? 'success' : isPartialSelected ? 'warning' : 'default'}>
                            {section.permissions.filter(p => selectedPermissions.includes(p.name)).length} / {section.permissions.length}
                          </Tag>
                        </Space>
                        <Checkbox
                          checked={isAllSelected}
                          indeterminate={isPartialSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSectionSelectAll(sectionKey, e.target.checked);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          انتخاب همه
                        </Checkbox>
                      </div>
                    }
                  >
                    <div style={{ padding: '16px', backgroundColor: '#fafafa', borderRadius: '8px' }}>
                      <Row gutter={[16, 16]}>
                        {section.permissions.map(permission => {
                          return (
                            <Col xs={24} sm={12} md={8} lg={6} key={permission.name}>
                              <Card 
                                size="small" 
                                style={{ 
                                  backgroundColor: selectedPermissions.includes(permission.name) ? '#e6f7ff' : '#fff',
                                  border: selectedPermissions.includes(permission.name) ? '1px solid #1890ff' : '1px solid #d9d9d9'
                                }}
                              >
                                <Checkbox
                                  checked={selectedPermissions.includes(permission.name)}
                                  onChange={(e) => handlePermissionChange(permission.name, e.target.checked)}
                                  style={{ width: '100%' }}
                                >
                                  <div>
                                    <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                                      {permission.description}
                                    </div>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>
                                      {permission.name}
                                    </Text>
                                  </div>
                                </Checkbox>
                              </Card>
                            </Col>
                          );
                        })}
                      </Row>
                    </div>
                  </Panel>
                );
              })}
            </Collapse>
          </Card>

          {/* دکمه‌های عملیات */}
          <div style={{ textAlign: 'center' }}>
            <Space size="large">
              <Button size="large" onClick={() => {
                form.resetFields();
                setSelectedPermissions([]);
              }}>
                پاک کردن فرم
              </Button>
              <Button 
                type="primary" 
                size="large"
                htmlType="submit" 
                loading={loading}
                icon={<PlusOutlined />}
                disabled={selectedPermissions.length === 0}
              >
                ایجاد نقش
              </Button>
            </Space>
          </div>
        </Form>
      </Card>
    </div>
  );
}
