import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { language, enabled } = body;

    if (!language) {
      return NextResponse.json(
        { error: 'زبان مشخص نشده است' },
        { status: 400 }
      );
    }

    // شبیه‌سازی ذخیره تنظیمات زبان
    // در واقعیت باید در دیتابیس ذخیره شود
    console.log(`Language ${language} ${enabled ? 'enabled' : 'disabled'}`);

    return NextResponse.json({
      success: true,
      message: enabled ? 'زبان فعال شد' : 'زبان غیرفعال شد',
      language,
      enabled
    });

  } catch (error) {
    console.error('Language toggle error:', error);
    return NextResponse.json(
      { error: 'خطا در تغییر وضعیت زبان' },
      { status: 500 }
    );
  }
}