import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/loyalty/settings - دریافت تنظیمات باشگاه
export async function GET() {
  try {
    let settings = await prisma.loyaltySettings.findFirst();

    // اگر تنظیمات وجود نداشت، تنظیمات پیش‌فرض ایجاد کن
    if (!settings) {
      settings = await prisma.loyaltySettings.create({
        data: {
          isEnabled: true,
          pointsExpireDays: 365,
          minPointsToRedeem: 100,
          welcomeMessage: 'به باشگاه مشتریان ما خوش آمدید!',
          emailNotifications: true,
          smsNotifications: true,
          pushNotifications: true,
          autoTierUpgrade: true,
          allowPartialRedemption: true,
          brandColors: JSON.stringify({
            primary: '#1890ff',
            secondary: '#52c41a'
          }),
          apiEnabled: false
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...settings,
        notifications: {
          email: settings.emailNotifications,
          sms: settings.smsNotifications,
          push: settings.pushNotifications
        },
        branding: settings.brandColors ? JSON.parse(settings.brandColors) : {},
        apiSettings: {
          enabled: settings.apiEnabled,
          key: settings.apiKey,
          webhook: settings.webhookUrl
        }
      }
    });

  } catch (error) {
    console.error('Error fetching loyalty settings:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت تنظیمات' },
      { status: 500 }
    );
  }
}

// PUT /api/loyalty/settings - ویرایش تنظیمات
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      isActive,
      pointsExpireDays,
      minPointsToRedeem,
      maxPointsPerTransaction,
      welcomeBonus,
      referralBonus,
      birthdayBonus,
      autoTierUpgrade,
      notifications,
      branding,
      apiSettings
    } = body;

    // پیدا کردن تنظیمات فعلی یا ایجاد جدید
    const existingSettings = await prisma.loyaltySettings.findFirst();

    const settingsData = {
      isActive: isActive ?? true,
      pointsExpireDays: pointsExpireDays ?? 365,
      minPointsToRedeem: minPointsToRedeem ?? 100,
      maxPointsPerTransaction: maxPointsPerTransaction ?? 1000,
      welcomeBonus: welcomeBonus ?? 50,
      referralBonus: referralBonus ?? 100,
      birthdayBonus: birthdayBonus ?? 200,
      autoTierUpgrade: autoTierUpgrade ?? true,
      notifications: JSON.stringify(notifications || {}),
      branding: JSON.stringify(branding || {}),
      apiSettings: JSON.stringify(apiSettings || {})
    };

    let settings;
    if (existingSettings) {
      settings = await prisma.loyaltySettings.update({
        where: { id: existingSettings.id },
        data: settingsData
      });
    } else {
      settings = await prisma.loyaltySettings.create({
        data: settingsData
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...settings,
        notifications: JSON.parse(settings.notifications),
        branding: JSON.parse(settings.branding),
        apiSettings: JSON.parse(settings.apiSettings)
      },
      message: 'تنظیمات با موفقیت ذخیره شد'
    });

  } catch (error) {
    console.error('Error updating loyalty settings:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ذخیره تنظیمات' },
      { status: 500 }
    );
  }
}
