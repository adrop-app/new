// ===============================================
// 🎯 انواع TypeScript برای مدیریت پرسنل و دسترسی‌ها  
// ===============================================

// وضعیت پرسنل
export type EmployeeStatus = 'active' | 'inactive' | 'on-leave' | 'terminated';

// نوع قرارداد کاری
export type WorkType = 'full-time' | 'part-time' | 'contract';

// تماس اضطراری
export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

// اطلاعات شخصی (فرم)
export interface PersonalInfoForm {
  firstName: string;
  lastName: string;
  nationalId: string;
  email?: string;
  phone: string;
  address: string;
  emergencyContact: EmergencyContact;
  birthDate: Date;
}

// اطلاعات شغلی (فرم)
export interface WorkInfoForm {
  department: string;
  position: string;
  hireDate: Date;
  salary?: number;
  workType: WorkType;
}

// مدارک آپلود شده
export interface UploadedDocuments {
  nationalCard?: string;
  birthCertificate?: string;
  photo?: string;
  guaranteeCheck?: string;
  resume?: string;
  other?: string[];
}

// اطلاعات شخصی (کامل)
export interface PersonalInfo extends PersonalInfoForm {
  avatar?: string;
}

// اطلاعات شغلی (کامل)
export interface WorkInfo extends WorkInfoForm {
  employeeCode: string;
}

// فرم پرسنل
export interface PersonnelForm {
  personalInfo: PersonalInfoForm;
  workInfo: WorkInfoForm;
  documents?: UploadedDocuments;
}

// پرسنل کامل
export interface Personnel {
  id: string;
  personalInfo: PersonalInfo;
  workInfo: WorkInfo;
  documents: UploadedDocuments;
  roleId?: string;
  status: EmployeeStatus;
  createdAt: Date;
  updatedAt: Date;
  username?: string;
  email?: string;
  roles?: string[];
}

// ===============================================
// 🎭 نقش‌ها و دسترسی‌ها
// ===============================================

// دسترسی
export interface Permission {
  id: string;
  name: string;
  category: string;
  description: string;
}

// دسته‌بندی دسترسی‌ها
export interface PermissionCategory {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
}

// نقش
export interface Role {
  id: string;
  name: string;
  department: string;
  description: string;
  permissions: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// فرم نقش
export interface RoleForm {
  name: string;
  department: string;
  description: string;
  permissions: string[];
}

// تخصیص نقش
export interface RoleAssignment {
  id: string;
  personnelId: string;
  roleId: string;
  assignedAt: Date;
  assignedBy: string;
  isActive: boolean;
  expiresAt?: Date;
}

// ===============================================
// 🏢 بخش‌ها و سازمان
// ===============================================

export interface Department {
  id: string;
  name: string;
  description: string;
  managerId?: string;
  isActive: boolean;
}

export interface Position {
  id: string;
  title: string;
  departmentId: string;
  description: string;
  requirements: string[];
  isActive: boolean;
}

// ===============================================
// 📊 آمار و گزارشات
// ===============================================

export interface PersonnelStats {
  total: number;
  active: number;
  inactive: number;
  onLeave: number;
  newHires: number;
  byDepartment: { [key: string]: number };
  byRole: { [key: string]: number };
}

export interface RoleStats {
  total: number;
  active: number;
  inactive: number;
  byDepartment: { [key: string]: number };
}

// ===============================================
// 🔍 جستجو و فیلتر
// ===============================================

export interface PersonnelFilter {
  search?: string;
  department?: string;
  role?: string;
  status?: EmployeeStatus;
  hireDate?: {
    from?: Date;
    to?: Date;
  };
}

export interface RoleFilter {
  search?: string;
  department?: string;
  level?: number;
  isActive?: boolean;
}

// ===============================================
// 📝 فرم‌ها و UI
// ===============================================

export type ModalMode = 'create' | 'edit' | 'view';
export type ActiveTab = 'personnel' | 'roles' | 'assignments';

export interface TableState {
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
  sorter: {
    field?: string;
    order?: 'ascend' | 'descend';
  };
  filters: any;
}

// ===============================================
// 🔐 دسترسی‌های سیستم
// ===============================================

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  {
    id: 'dashboard',
    name: 'داشبورد و آمار',
    description: 'دسترسی به داشبورد و مشاهده آمار کلی',
    permissions: [
      { id: 'dashboard_view', name: 'مشاهده داشبورد', category: 'dashboard', description: 'دسترسی به صفحه اصلی داشبورد' },
      { id: 'dashboard_stats_view', name: 'مشاهده آمار', category: 'dashboard', description: 'مشاهده آمار فروش و عملکرد' },
      { id: 'dashboard_stats_export', name: 'خروجی آمار', category: 'dashboard', description: 'دانلود گزارشات آماری' },
      { id: 'dashboard_analytics_view', name: 'تحلیل داده‌ها', category: 'dashboard', description: 'دسترسی به تحلیل‌های پیشرفته' }
    ]
  },
  {
    id: 'orders',
    name: 'مدیریت سفارشات',
    description: 'مدیریت سفارشات مشتریان',
    permissions: [
      { id: 'orders_view', name: 'مشاهده سفارشات', category: 'orders', description: 'مشاهده لیست سفارشات' },
      { id: 'orders_create', name: 'ایجاد سفارش', category: 'orders', description: 'ثبت سفارش جدید' },
      { id: 'orders_edit', name: 'ویرایش سفارش', category: 'orders', description: 'تغییر جزئیات سفارش' },
      { id: 'orders_cancel', name: 'لغو سفارش', category: 'orders', description: 'لغو سفارشات' },
      { id: 'orders_customer_info', name: 'اطلاعات مشتری', category: 'orders', description: 'مشاهده اطلاعات شخصی مشتری' },
      { id: 'orders_history_view', name: 'تاریخچه سفارشات', category: 'orders', description: 'مشاهده سوابق سفارشات مشتری' }
    ]
  },
  {
    id: 'cashier',
    name: 'صندوق و پرداخت',
    description: 'مدیریت پرداخت‌ها و صندوق',
    permissions: [
      { id: 'cashier_access', name: 'دسترسی به صندوق', category: 'cashier', description: 'ورود به سیستم صندوق' },
      { id: 'cashier_payment_process', name: 'پردازش پرداخت', category: 'cashier', description: 'انجام تراکنش‌های مالی' },
      { id: 'cashier_invoice_issue', name: 'صدور فاکتور', category: 'cashier', description: 'چاپ و صدور فاکتور' },
      { id: 'cashier_daily_stats', name: 'آمار روزانه', category: 'cashier', description: 'مشاهده گزارش روزانه صندوق' },
      { id: 'cashier_discounts', name: 'مدیریت تخفیف', category: 'cashier', description: 'اعمال و مدیریت تخفیفات' }
    ]
  },
  {
    id: 'kitchen',
    name: 'آشپزخانه',
    description: 'مدیریت آشپزخانه و تولید',
    permissions: [
      { id: 'kitchen_orders_view', name: 'سفارشات آشپزخانه', category: 'kitchen', description: 'مشاهده سفارشات در صف آشپزخانه' },
      { id: 'kitchen_status_update', name: 'بروزرسانی وضعیت', category: 'kitchen', description: 'تغییر وضعیت آماده‌سازی غذا' },
      { id: 'kitchen_queue_manage', name: 'مدیریت صف', category: 'kitchen', description: 'مدیریت اولویت‌بندی سفارشات' },
      { id: 'kitchen_inventory_view', name: 'موجودی مواد', category: 'kitchen', description: 'مشاهده موجودی مواد اولیه' }
    ]
  },
  {
    id: 'customers',
    name: 'مدیریت مشتریان',
    description: 'مدیریت اطلاعات و روابط مشتریان',
    permissions: [
      { id: 'customers_view', name: 'مشاهده مشتریان', category: 'customers', description: 'مشاهده لیست مشتریان' },
      { id: 'customers_create', name: 'ایجاد مشتری', category: 'customers', description: 'ثبت مشتری جدید' },
      { id: 'customers_edit', name: 'ویرایش مشتری', category: 'customers', description: 'تغییر اطلاعات مشتری' },
      { id: 'customers_history', name: 'تاریخچه خرید', category: 'customers', description: 'مشاهده سوابق خرید مشتری' },
      { id: 'customers_loyalty', name: 'برنامه وفاداری', category: 'customers', description: 'مدیریت امتیازات و جوایز' }
    ]
  },
  {
    id: 'menu',
    name: 'مدیریت منو',
    description: 'مدیریت منو و محصولات',
    permissions: [
      { id: 'menu_view', name: 'مشاهده منو', category: 'menu', description: 'مشاهده منو و محصولات' },
      { id: 'menu_items_add', name: 'اضافه کردن محصول', category: 'menu', description: 'افزودن غذا و نوشیدنی جدید' },
      { id: 'menu_prices_edit', name: 'ویرایش قیمت', category: 'menu', description: 'تغییر قیمت محصولات' },
      { id: 'menu_categories_manage', name: 'مدیریت دسته‌بندی', category: 'menu', description: 'ایجاد و ویرایش دسته‌بندی‌ها' },
      { id: 'menu_inventory_set', name: 'تنظیم موجودی', category: 'menu', description: 'تعیین وضعیت موجودی محصولات' }
    ]
  },
  {
    id: 'marketing',
    name: 'بازاریابی و تبلیغات',
    description: 'مدیریت بازاریابی و تبلیغات',
    permissions: [
      { id: 'marketing_campaigns_create', name: 'ایجاد کمپین', category: 'marketing', description: 'ایجاد کمپین تبلیغاتی' },
      { id: 'marketing_coupons_manage', name: 'مدیریت کوپن', category: 'marketing', description: 'ایجاد و مدیریت کوپن‌های تخفیف' },
      { id: 'marketing_analytics', name: 'تحلیل بازاریابی', category: 'marketing', description: 'تحلیل عملکرد کمپین‌ها' },
      { id: 'marketing_social_media', name: 'شبکه‌های اجتماعی', category: 'marketing', description: 'مدیریت حضور در شبکه‌های اجتماعی' }
    ]
  },
  {
    id: 'ai',
    name: 'هوش مصنوعی',
    description: 'سیستم‌های هوش مصنوعی',
    permissions: [
      { id: 'ai_training_access', name: 'آموزش AI', category: 'ai', description: 'دسترسی به آموزش هوش مصنوعی' },
      { id: 'ai_customer_analysis', name: 'تحلیل مشتری', category: 'ai', description: 'تحلیل رفتار مشتریان با AI' },
      { id: 'ai_sales_prediction', name: 'پیش‌بینی فروش', category: 'ai', description: 'پیش‌بینی فروش با هوش مصنوعی' },
      { id: 'ai_chatbot_manage', name: 'مدیریت چت‌بات', category: 'ai', description: 'تنظیم و مدیریت چت‌بات' }
    ]
  }
];

// لیست تمام دسترسی‌ها
export const ALL_PERMISSIONS = PERMISSION_CATEGORIES.flatMap(category => 
  category.permissions.map(permission => permission.id)
);

export type PermissionId = typeof ALL_PERMISSIONS[number];

// ===============================================
// 🔄 Types منسوخ شده برای سازگاری با فایل‌های قدیمی
// ===============================================

// @deprecated - استفاده از Personnel کنید
export interface TeamMember {
  id: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    nationalId: string;
    email?: string;
    phone: string;
    avatar?: string;
    address?: {
      street: string;
      city: string;
      postalCode: string;
    };
    emergencyContact: {
      name: string;
      phone: string;
      relation: string;
    };
    birthDate: Date;
  };
  workInfo: {
    employeeCode: string;
    department: string;
    position: string;
    role: {
      id: string;
      name: string;
      displayName: string;
      permissions: string[];
    };
    hireDate: Date;
    salary?: number;
    workType: WorkType;
    shiftPattern?: string;
  };
  status: EmployeeStatus;
  createdAt: Date;
  updatedAt: Date;
  documents?: {
    nationalCard?: string;
    photo?: string;
    resume?: string;
  };
}

// @deprecated - استفاده از Role کنید  
export interface EmployeeRole {
  id: string;
  name: string;
  displayName: string;
  department: string;
  permissions: string[];
  level: number;
  isActive: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// @deprecated - حذف شده
export interface ShiftSchedule {
  id: string;
  employeeId: string;
  date: Date;
  startTime: string;
  endTime: string;
  break?: string;
  notes?: string;
  type?: string;
  pattern?: string;
  workDays?: string[];
  startDate?: Date;
  endDate?: Date;
}

// @deprecated - حذف شده
export interface DailyShift {
  id: string;
  date: Date;
  shifts: ShiftSchedule[];
}

// @deprecated - استفاده از Personnel statistics کنید
export interface TeamStats {
  totalEmployees: number;
  activeEmployees: number;
  onLeaveEmployees: number;
  departments: { [key: string]: number };
}

// @deprecated - استفاده از PersonnelForm کنید
export interface TeamMemberForm {
  name: string;
  email: string;
  role: string;
  department: string;
}

// @deprecated - حذف شده
export interface ShiftScheduleForm {
  employeeId: string;
  date: Date;
  startTime: string;
  endTime: string;
  break?: string;
  notes?: string;
  type?: string;
  pattern?: string;
  workDays?: string[];
  startDate?: Date;
  endDate?: Date;
}

// @deprecated - استفاده از RoleForm کنید
export interface EmployeeRoleForm {
  name: string;
  department: string;
  permissions: string[];
  level: number;
}

// @deprecated - استفاده از PersonnelFilter کنید
export interface TeamFilter {
  department?: string;
  role?: string;
  status?: EmployeeStatus;
  search?: string;
}

// @deprecated - حذف شده
export interface ShiftFilter {
  date?: Date;
  employee?: string;
  department?: string;
}

// @deprecated - استفاده از Personnel کنید
export interface SystemUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  avatar?: string;
}