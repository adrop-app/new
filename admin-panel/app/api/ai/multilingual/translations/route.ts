import { NextRequest, NextResponse } from 'next/server';

// شبیه‌سازی داده‌های ترجمه
const mockTranslations = [
  {
    id: '1',
    key: 'welcome_message',
    originalText: 'به رستوران ما خوش آمدید',
    translations: {
      en: 'Welcome to our restaurant',
      ar: 'مرحباً بكم في مطعمنا',
      tr: 'Restoranımıza hoş geldiniz'
    },
    category: 'messages',
    status: 'completed',
    lastUpdated: new Date().toISOString()
  },
  {
    id: '2',
    key: 'menu_title',
    originalText: 'منوی غذا',
    translations: {
      en: 'Food Menu',
      ar: 'قائمة الطعام',
      tr: 'Yemek Menüsü'
    },
    category: 'menu',
    status: 'completed',
    lastUpdated: new Date().toISOString()
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const language = searchParams.get('language');

    let filteredTranslations = mockTranslations;

    if (category) {
      filteredTranslations = filteredTranslations.filter(t => t.category === category);
    }

    if (language) {
      filteredTranslations = filteredTranslations.filter(t => t.translations[language]);
    }

    return NextResponse.json(filteredTranslations);

  } catch (error) {
    console.error('Get translations error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت ترجمه‌ها' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, originalText, translations, category } = body;

    if (!key || !originalText || !category) {
      return NextResponse.json(
        { error: 'فیلدهای الزامی کامل نیست' },
        { status: 400 }
      );
    }

    const newTranslation = {
      id: (mockTranslations.length + 1).toString(),
      key,
      originalText,
      translations: translations || {},
      category,
      status: 'pending',
      lastUpdated: new Date().toISOString()
    };

    mockTranslations.push(newTranslation);

    return NextResponse.json({
      success: true,
      translation: newTranslation
    });

  } catch (error) {
    console.error('Create translation error:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد ترجمه' },
      { status: 500 }
    );
  }
}