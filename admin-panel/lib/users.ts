// سیستم مدیریت کاربران متمرکز
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key';

// تایپ‌های سیستم
export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  role: string;
  permissions: string[];
  status: 'active' | 'inactive' | 'suspended';
  department?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface AuthResult {
  success: boolean;
  user?: Omit<User, 'password'>;
  token?: string;
  message?: string;
}

// کاربران سیستم (در memory - برای production از دیتابیس استفاده کنید)
// از global variable برای جلوگیری از reset شدن در development mode
const globalForUsers = globalThis as unknown as {
  systemUsers: User[] | undefined
}

export let SYSTEM_USERS: User[] = globalForUsers.systemUsers ?? [
  {
    id: '1',
    email: 'admin@adrop.com',
    password: '$2b$12$GPsXqM4y69tYbXfSnMzdxOjVoW/7bZIIZMtFBFuChtX1U6vv3klQW', // admin123
    name: 'مدیر سیستم',
    role: 'ADMIN',
    permissions: ['*'],
    status: 'active',
    department: 'مدیریت',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

if (process.env.NODE_ENV !== 'production') {
  globalForUsers.systemUsers = SYSTEM_USERS;
}

// ==== توابع اصلی Authentication ====

export async function authenticateUser(credentials: LoginCredentials): Promise<AuthResult> {
  try {
    const { email, password, remember } = credentials;

    if (!email || !password) {
      return { success: false, message: 'ایمیل و رمز عبور الزامی است' };
    }

    const user = findUserByEmail(email);
    if (!user) {
      return { success: false, message: 'کاربر یافت نشد' };
    }

    if (user.status !== 'active') {
      return { success: false, message: 'حساب کاربری غیرفعال است' };
    }

    const isPasswordValid = await verifyPassword(user, password);
    if (!isPasswordValid) {
      return { success: false, message: 'رمز عبور اشتباه است' };
    }

    // به‌روزرسانی زمان آخرین ورود
    await updateUserLastLogin(user.id);

    // تولید JWT token
    const tokenExpiry = remember ? '30d' : '24h';
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      },
      JWT_SECRET,
      { expiresIn: tokenExpiry }
    );

    const { password: _, ...userWithoutPassword } = user;

    return {
      success: true,
      user: userWithoutPassword,
      token,
      message: 'ورود موفقیت‌آمیز'
    };

  } catch (error) {
    console.error('Authentication error:', error);
    return { success: false, message: 'خطای داخلی سرور' };
  }
}

export function verifyAuthToken(token: string): { success: boolean; user?: Omit<User, 'password'> } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = findUserById(decoded.userId);
    
    if (!user || user.status !== 'active') {
      return { success: false };
    }

    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
  } catch (error) {
    return { success: false };
  }
}

// ==== توابع مدیریت کاربران ====

export function findUserByEmail(email: string): User | undefined {
  return SYSTEM_USERS.find(user => 
    user.email.toLowerCase() === email.toLowerCase()
  );
}

export function findUserById(id: string): User | undefined {
  return SYSTEM_USERS.find(user => user.id === id);
}

export function getAllUsers(): Omit<User, 'password'>[] {
  return SYSTEM_USERS.map(user => {
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  });
}

export async function createUser(userData: Omit<User, 'id' | 'password' | 'createdAt' | 'updatedAt'> & { password: string }): Promise<{ success: boolean; user?: Omit<User, 'password'>; message?: string }> {
  try {
    // بررسی duplicate email
    if (findUserByEmail(userData.email)) {
      return { success: false, message: 'ایمیل قبلاً ثبت شده است' };
    }

    // هش کردن رمز عبور
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // ایجاد کاربر جدید
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    SYSTEM_USERS.push(newUser);

    const { password: _, ...userWithoutPassword } = newUser;
    return { success: true, user: userWithoutPassword, message: 'کاربر با موفقیت ایجاد شد' };

  } catch (error) {
    console.error('Create user error:', error);
    return { success: false, message: 'خطا در ایجاد کاربر' };
  }
}

export async function updateUser(userId: string, updateData: Partial<User>): Promise<{ success: boolean; user?: Omit<User, 'password'>; message?: string }> {
  try {
    const userIndex = SYSTEM_USERS.findIndex(user => user.id === userId);
    if (userIndex === -1) {
      return { success: false, message: 'کاربر یافت نشد' };
    }

    // اگر رمز عبور جدید ارسال شده، آن را هش کنیم
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12);
    }

    // به‌روزرسانی کاربر
    SYSTEM_USERS[userIndex] = {
      ...SYSTEM_USERS[userIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    const { password: _, ...userWithoutPassword } = SYSTEM_USERS[userIndex];
    return { success: true, user: userWithoutPassword, message: 'کاربر با موفقیت به‌روزرسانی شد' };

  } catch (error) {
    console.error('Update user error:', error);
    return { success: false, message: 'خطا در به‌روزرسانی کاربر' };
  }
}

export function deleteUser(userId: string): { success: boolean; message?: string } {
  try {
    const userIndex = SYSTEM_USERS.findIndex(user => user.id === userId);
    if (userIndex === -1) {
      return { success: false, message: 'کاربر یافت نشد' };
    }

    // بررسی عدم حذف آخرین admin
    const user = SYSTEM_USERS[userIndex];
    if (user.role === 'ADMIN') {
      const adminCount = SYSTEM_USERS.filter(u => u.role === 'ADMIN').length;
      if (adminCount <= 1) {
        return { success: false, message: 'نمی‌توان آخرین مدیر را حذف کرد' };
      }
    }

    SYSTEM_USERS.splice(userIndex, 1);
    return { success: true, message: 'کاربر با موفقیت حذف شد' };

  } catch (error) {
    console.error('Delete user error:', error);
    return { success: false, message: 'خطا در حذف کاربر' };
  }
}

// ==== توابع کمکی ====

export async function verifyPassword(user: User, password: string): Promise<boolean> {
  return await bcrypt.compare(password, user.password);
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<boolean> {
  try {
    console.log('🔄 updateUserPassword called with userId:', userId);
    const userIndex = SYSTEM_USERS.findIndex(user => user.id === userId);
    
    console.log('🔍 User index found:', userIndex);
    
    if (userIndex === -1) {
      console.log('❌ User not found');
      return false;
    }

    console.log('🔒 Current password hash:', SYSTEM_USERS[userIndex].password.substring(0, 30) + '...');

    // هش کردن رمز عبور جدید
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    console.log('🆕 New password hash:', hashedPassword.substring(0, 30) + '...');
    
    // به‌روزرسانی رمز عبور و تاریخ
    SYSTEM_USERS[userIndex].password = hashedPassword;
    SYSTEM_USERS[userIndex].updatedAt = new Date().toISOString();
    
    // به‌روزرسانی global variable هم
    if (process.env.NODE_ENV !== 'production' && globalForUsers.systemUsers) {
      globalForUsers.systemUsers[userIndex].password = hashedPassword;
      globalForUsers.systemUsers[userIndex].updatedAt = new Date().toISOString();
    }
    
    console.log('✅ Password updated in memory');
    console.log('🔒 Updated password hash:', SYSTEM_USERS[userIndex].password.substring(0, 30) + '...');
    
    return true;
  } catch (error) {
    console.error('Update password error:', error);
    return false;
  }
}

export async function changeUserPassword(userId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
  try {
    const user = findUserById(userId);
    
    if (!user) {
      return { success: false, error: 'کاربر یافت نشد' };
    }

    // بررسی رمز عبور فعلی
    const isCurrentPasswordValid = await verifyPassword(user, currentPassword);
    if (!isCurrentPasswordValid) {
      return { success: false, error: 'رمز عبور فعلی اشتباه است' };
    }

    // تغییر رمز عبور
    const passwordUpdated = await updateUserPassword(userId, newPassword);
    if (!passwordUpdated) {
      return { success: false, error: 'خطا در به‌روزرسانی رمز عبور' };
    }

    return { success: true };
  } catch (error) {
    console.error('Change password error:', error);
    return { success: false, error: 'خطای داخلی سرور' };
  }
}

export async function updateUserLastLogin(userId: string): Promise<void> {
  const userIndex = SYSTEM_USERS.findIndex(user => user.id === userId);
  if (userIndex !== -1) {
    SYSTEM_USERS[userIndex].lastLogin = new Date().toISOString();
    SYSTEM_USERS[userIndex].updatedAt = new Date().toISOString();
  }
}

// ==== توابع Permission ====

export function hasPermission(user: Omit<User, 'password'>, permission: string): boolean {
  if (!user || !user.permissions) return false;
  return user.permissions.includes('*') || user.permissions.includes(permission);
}

export function hasRole(user: Omit<User, 'password'>, role: string): boolean {
  if (!user) return false;
  return user.role === role;
}
