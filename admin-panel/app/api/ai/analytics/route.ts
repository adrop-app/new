import { NextRequest, NextResponse } from 'next/server';

interface AnalyticsData {
  totalConversations: number;
  totalMessages: number;
  averageResponseTime: number;
  satisfactionRate: number;
  languageDistribution: { [key: string]: number };
  dailyStats: Array<{ date: string; conversations: number; messages: number }>;
  topQuestions: Array<{ question: string; count: number; category: string }>;
  systemHealth: {
    aiEngine: string;
    database: string;
    multilingual: string;
    smartCustomer: string;
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7d';

    // شبیه‌سازی داده‌های آنالیتیکس
    const mockData: AnalyticsData = {
      totalConversations: Math.floor(Math.random() * 500) + 1000,
      totalMessages: Math.floor(Math.random() * 2000) + 8000,
      averageResponseTime: Math.random() * 1.5 + 0.5,
      satisfactionRate: Math.random() * 10 + 90,
      languageDistribution: {
        fa: Math.floor(Math.random() * 20) + 60,
        en: Math.floor(Math.random() * 15) + 15,
        ar: Math.floor(Math.random() * 10) + 5,
        tr: Math.floor(Math.random() * 5) + 3,
        fr: Math.floor(Math.random() * 3) + 1,
        de: Math.floor(Math.random() * 2) + 1
      },
      dailyStats: Array.from({ length: 5 }, (_, i) => ({
        date: new Date(Date.now() - (4 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        conversations: Math.floor(Math.random() * 30) + 40,
        messages: Math.floor(Math.random() * 100) + 200
      })),
      topQuestions: [
        { question: 'منوی امروز چیست؟', count: Math.floor(Math.random() * 50) + 100, category: 'menu' },
        { question: 'ساعت کاری رستوران؟', count: Math.floor(Math.random() * 40) + 80, category: 'info' },
        { question: 'چطور رزرو کنم؟', count: Math.floor(Math.random() * 30) + 70, category: 'reservation' },
        { question: 'قیمت غذاها چقدر است؟', count: Math.floor(Math.random() * 25) + 60, category: 'pricing' },
        { question: 'آدرس رستوران کجاست؟', count: Math.floor(Math.random() * 20) + 50, category: 'location' }
      ],
      systemHealth: {
        aiEngine: Math.random() > 0.1 ? 'healthy' : 'warning',
        database: Math.random() > 0.05 ? 'healthy' : 'error',
        multilingual: Math.random() > 0.15 ? 'healthy' : 'warning',
        smartCustomer: Math.random() > 0.2 ? 'healthy' : 'warning'
      }
    };

    // تنظیم داده‌ها بر اساس بازه زمانی
    switch (range) {
      case '1d':
        mockData.totalConversations = Math.floor(mockData.totalConversations / 7);
        mockData.totalMessages = Math.floor(mockData.totalMessages / 7);
        break;
      case '30d':
        mockData.totalConversations *= 4;
        mockData.totalMessages *= 4;
        break;
      case '90d':
        mockData.totalConversations *= 12;
        mockData.totalMessages *= 12;
        break;
    }

    return NextResponse.json(mockData);

  } catch (error) {
    console.error('Analytics API Error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت آمار' },
      { status: 500 }
    );
  }
}