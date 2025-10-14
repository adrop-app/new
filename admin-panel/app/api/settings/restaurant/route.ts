import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const RESTAURANT_DATA_FILE = path.join(process.cwd(), 'data', 'restaurant.json');

// اطمینان از وجود پوشه data
async function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

// خواندن اطلاعات رستوران
async function getRestaurantData() {
  try {
    await ensureDataDir();
    const data = await fs.readFile(RESTAURANT_DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // اگر فایل موجود نباشد، داده‌های پیش‌فرض برگردان
    return {
      name: 'A-DROP',
      description: '',
      address: '',
      phone: '',
      email: '',
      domain: '',
      location: null,
      logo: null,
      favicon: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
}

// ذخیره اطلاعات رستوران
async function saveRestaurantData(data: any) {
  await ensureDataDir();
  data.updatedAt = new Date().toISOString();
  await fs.writeFile(RESTAURANT_DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// GET - دریافت اطلاعات رستوران
export async function GET() {
  try {
    const restaurant = await getRestaurantData();
    return NextResponse.json({
      success: true,
      restaurant
    });
  } catch (error) {
    console.error('خطا در دریافت اطلاعات رستوران:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در دریافت اطلاعات رستوران'
    }, { status: 500 });
  }
}

// POST - بروزرسانی اطلاعات رستوران
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // دریافت اطلاعات فعلی
    const currentData = await getRestaurantData();
    
    // بروزرسانی فیلدهای متنی
    const updatedData = {
      ...currentData,
      name: formData.get('name') as string || currentData.name,
      description: formData.get('description') as string || currentData.description,
      address: formData.get('address') as string || currentData.address,
      phone: formData.get('phone') as string || currentData.phone,
      email: formData.get('email') as string || currentData.email,
      domain: formData.get('domain') as string || currentData.domain,
    };

    // پردازش موقعیت نقشه
    const locationStr = formData.get('location') as string;
    if (locationStr) {
      try {
        updatedData.location = JSON.parse(locationStr);
      } catch (e) {
        console.error('خطا در پردازش موقعیت:', e);
      }
    }

    // پردازش فایل لوگو
    const logoFile = formData.get('logo') as File;
    if (logoFile && logoFile.size > 0) {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadsDir, { recursive: true });
      
      const logoPath = path.join(uploadsDir, `logo-${Date.now()}.${logoFile.name.split('.').pop()}`);
      const logoBuffer = Buffer.from(await logoFile.arrayBuffer());
      await fs.writeFile(logoPath, logoBuffer);
      
      updatedData.logo = `/uploads/${path.basename(logoPath)}`;
    }

    // پردازش فایل favicon
    const faviconFile = formData.get('favicon') as File;
    if (faviconFile && faviconFile.size > 0) {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadsDir, { recursive: true });
      
      const faviconPath = path.join(uploadsDir, `favicon-${Date.now()}.${faviconFile.name.split('.').pop()}`);
      const faviconBuffer = Buffer.from(await faviconFile.arrayBuffer());
      await fs.writeFile(faviconPath, faviconBuffer);
      
      updatedData.favicon = `/uploads/${path.basename(faviconPath)}`;
    }

    // ذخیره اطلاعات بروزرسانی شده
    await saveRestaurantData(updatedData);

    return NextResponse.json({
      success: true,
      message: 'اطلاعات رستوران با موفقیت بروزرسانی شد',
      restaurant: updatedData
    });

  } catch (error) {
    console.error('خطا در بروزرسانی اطلاعات رستوران:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در بروزرسانی اطلاعات رستوران'
    }, { status: 500 });
  }
}
