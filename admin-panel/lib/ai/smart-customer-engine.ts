// ===============================================
// 🤖 Smart Customer Management Engine with AI
// ===============================================

import { PrismaClient } from '@prisma/client';

interface CustomerBehaviorProfile {
  customerId: string;
  preferences: {
    favoriteCategories: string[];
    dislikedCategories: string[];
    priceRange: { min: number; max: number };
    dietaryRestrictions: string[];
    orderFrequency: 'low' | 'medium' | 'high';
    timePreferences: string[];
  };
  patterns: {
    orderTimes: number[]; // Hour of day (0-23)
    orderDays: number[]; // Day of week (0-6)
    averageOrderValue: number;
    seasonalTrends: { [season: string]: number };
  };
  segments: string[];
  lastUpdated: Date;
}

interface PersonalizationData {
  recommendations: Array<{
    itemId: string;
    itemName: string;
    confidence: number;
    reason: string;
  }>;
  promotions: Array<{
    type: 'discount' | 'free_item' | 'bundle';
    value: number;
    description: string;
    validUntil: Date;
  }>;
  messages: Array<{
    type: 'welcome' | 'return' | 'special' | 'birthday';
    content: string;
    priority: number;
  }>;
}

interface CustomerSegment {
  id: string;
  name: string;
  description: string;
  criteria: {
    orderCount?: { min?: number; max?: number };
    totalSpent?: { min?: number; max?: number };
    avgOrderValue?: { min?: number; max?: number };
    lastOrderDays?: number;
    favoriteCategories?: string[];
  };
  actions: {
    promotions: string[];
    communications: string[];
    priorities: number;
  };
}

interface CustomerInsight {
  customerId: string;
  insights: Array<{
    type: 'behavior' | 'preference' | 'risk' | 'opportunity';
    title: string;
    description: string;
    confidence: number;
    actionable: boolean;
    suggestedActions: string[];
  }>;
  score: {
    loyalty: number; // 0-100
    satisfaction: number; // 0-100
    lifetime_value: number;
    churn_risk: number; // 0-100
  };
  trends: {
    orderFrequency: 'increasing' | 'decreasing' | 'stable';
    spendingPattern: 'increasing' | 'decreasing' | 'stable';
    engagement: 'high' | 'medium' | 'low';
  };
}

export class SmartCustomerEngine {
  private prisma: PrismaClient;
  private behaviorCache: Map<string, CustomerBehaviorProfile> = new Map();
  private segmentCache: Map<string, CustomerSegment[]> = new Map();
  private insightCache: Map<string, CustomerInsight> = new Map();

  constructor() {
    this.prisma = new PrismaClient();
  }

  // ===============================================
  // 🎯 Customer Behavior Analysis
  // ===============================================

  async analyzeCustomerBehavior(customerId: string): Promise<CustomerBehaviorProfile> {
    try {
      // بررسی کش
      if (this.behaviorCache.has(customerId)) {
        const cached = this.behaviorCache.get(customerId)!;
        if (Date.now() - cached.lastUpdated.getTime() < 30 * 60 * 1000) { // 30 minutes
          return cached;
        }
      }

      // دریافت تاریخچه سفارشات مشتری
      const orders = await this.prisma.order.findMany({
        where: { customerId },
        include: {
          items: {
            include: {
              menuItem: {
                include: {
                  category: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 100 // آخرین 100 سفارش
      });

      const customer = await this.prisma.customer.findUnique({
        where: { id: customerId }
      });

      if (!customer || orders.length === 0) {
        throw new Error('Customer not found or no order history');
      }

      // تحلیل رفتارهای مشتری
      const profile = this.buildBehaviorProfile(customerId, orders, customer);
      
      // ذخیره در کش
      this.behaviorCache.set(customerId, profile);

      // ثبت در دیتابیس برای تاریخچه
      await this.saveBehaviorProfile(profile);

      return profile;
    } catch (error) {
      console.error('Customer behavior analysis error:', error);
      throw error;
    }
  }

  private buildBehaviorProfile(customerId: string, orders: any[], customer: any): CustomerBehaviorProfile {
    const categoryFrequency: { [key: string]: number } = {};
    const orderTimes: number[] = [];
    const orderDays: number[] = [];
    const orderValues: number[] = [];
    const monthlySpending: { [month: string]: number } = {};

    // تحلیل سفارشات
    orders.forEach(order => {
      const orderDate = new Date(order.createdAt);
      orderTimes.push(orderDate.getHours());
      orderDays.push(orderDate.getDay());
      orderValues.push(order.totalAmount);

      const monthKey = `${orderDate.getFullYear()}-${orderDate.getMonth() + 1}`;
      monthlySpending[monthKey] = (monthlySpending[monthKey] || 0) + order.totalAmount;

      // تحلیل دسته‌بندی‌های محبوب
      order.items.forEach((item: any) => {
        const categoryName = item.menuItem.category.name;
        categoryFrequency[categoryName] = (categoryFrequency[categoryName] || 0) + item.quantity;
      });
    });

    // استخراج ترجیحات
    const sortedCategories = Object.entries(categoryFrequency)
      .sort(([,a], [,b]) => b - a);
    
    const favoriteCategories = sortedCategories.slice(0, 3).map(([name]) => name);
    const dislikedCategories = sortedCategories.slice(-2).map(([name]) => name);

    // محاسبه بازه قیمت
    const minPrice = Math.min(...orderValues);
    const maxPrice = Math.max(...orderValues);
    const avgOrderValue = orderValues.reduce((a, b) => a + b, 0) / orderValues.length;

    // تعیین فراوانی سفارش
    const daysSinceFirst = orders.length > 0 ? 
      (Date.now() - new Date(orders[orders.length - 1].createdAt).getTime()) / (1000 * 60 * 60 * 24) : 0;
    const orderFrequency = daysSinceFirst > 0 ? 
      (orders.length / daysSinceFirst > 0.1 ? 'high' : 
       orders.length / daysSinceFirst > 0.03 ? 'medium' : 'low') as 'low' | 'medium' | 'high' : 'low';

    // تحلیل زمان‌های مورد علاقه
    const timePreferences = this.analyzeTimePreferences(orderTimes);

    // بخش‌بندی مشتری
    const segments = this.determineCustomerSegments(orders, avgOrderValue, orderFrequency);

    return {
      customerId,
      preferences: {
        favoriteCategories,
        dislikedCategories,
        priceRange: { min: minPrice, max: maxPrice },
        dietaryRestrictions: [], // TODO: استخراج از تاریخچه
        orderFrequency,
        timePreferences
      },
      patterns: {
        orderTimes: this.getMostCommonHours(orderTimes),
        orderDays: this.getMostCommonDays(orderDays),
        averageOrderValue: avgOrderValue,
        seasonalTrends: this.analyzeSeasonalTrends(monthlySpending)
      },
      segments,
      lastUpdated: new Date()
    };
  }

  private analyzeTimePreferences(orderTimes: number[]): string[] {
    const timeSlots = {
      'صبح زود': [6, 7, 8, 9],
      'صبح': [9, 10, 11],
      'ظهر': [11, 12, 13, 14],
      'بعدازظهر': [14, 15, 16, 17],
      'عصر': [17, 18, 19],
      'شب': [19, 20, 21, 22],
      'شب دیر': [22, 23, 0, 1, 2, 3, 4, 5]
    };

    const slotCounts: { [slot: string]: number } = {};
    
    Object.entries(timeSlots).forEach(([slot, hours]) => {
      slotCounts[slot] = orderTimes.filter(hour => hours.includes(hour)).length;
    });

    return Object.entries(slotCounts)
      .filter(([, count]) => count > 0)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 2)
      .map(([slot]) => slot);
  }

  private getMostCommonHours(hours: number[]): number[] {
    const frequency: { [hour: number]: number } = {};
    hours.forEach(hour => {
      frequency[hour] = (frequency[hour] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => parseInt(hour));
  }

  private getMostCommonDays(days: number[]): number[] {
    const frequency: { [day: number]: number } = {};
    days.forEach(day => {
      frequency[day] = (frequency[day] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([day]) => parseInt(day));
  }

  private analyzeSeasonalTrends(monthlySpending: { [month: string]: number }): { [season: string]: number } {
    const seasons = {
      'بهار': [3, 4, 5],
      'تابستان': [6, 7, 8],
      'پاییز': [9, 10, 11],
      'زمستان': [12, 1, 2]
    };

    const seasonalSpending: { [season: string]: number } = {};

    Object.entries(monthlySpending).forEach(([monthKey, amount]) => {
      const month = parseInt(monthKey.split('-')[1]);
      
      Object.entries(seasons).forEach(([season, months]) => {
        if (months.includes(month)) {
          seasonalSpending[season] = (seasonalSpending[season] || 0) + amount;
        }
      });
    });

    return seasonalSpending;
  }

  private determineCustomerSegments(orders: any[], avgOrderValue: number, orderFrequency: string): string[] {
    const segments: string[] = [];

    // VIP Customer
    if (orders.length > 20 && avgOrderValue > 300000) {
      segments.push('VIP');
    }

    // Regular Customer
    if (orders.length > 10 && orderFrequency === 'high') {
      segments.push('مشتری منظم');
    }

    // High Value Customer
    if (avgOrderValue > 500000) {
      segments.push('مشتری پرارزش');
    }

    // New Customer
    if (orders.length <= 3) {
      segments.push('مشتری جدید');
    }

    // Frequent Buyer
    if (orderFrequency === 'high') {
      segments.push('خریدار مکرر');
    }

    // Occasional Customer
    if (orderFrequency === 'low' && orders.length > 5) {
      segments.push('مشتری گاه‌به‌گاه');
    }

    return segments.length > 0 ? segments : ['مشتری عادی'];
  }

  // ===============================================
  // 🎨 Personalization Engine
  // ===============================================

  async generatePersonalization(customerId: string): Promise<PersonalizationData> {
    try {
      const behaviorProfile = await this.analyzeCustomerBehavior(customerId);
      const customerInsights = await this.generateCustomerInsights(customerId);

      // ایجاد پیشنهادات شخصی‌سازی شده
      const recommendations = await this.generateRecommendations(behaviorProfile);
      const promotions = await this.generatePersonalizedPromotions(behaviorProfile, customerInsights);
      const messages = await this.generatePersonalizedMessages(behaviorProfile, customerInsights);

      return {
        recommendations,
        promotions,
        messages
      };
    } catch (error) {
      console.error('Personalization generation error:', error);
      throw error;
    }
  }

  private async generateRecommendations(profile: CustomerBehaviorProfile): Promise<PersonalizationData['recommendations']> {
    const recommendations: PersonalizationData['recommendations'] = [];

    try {
      // پیشنهاد بر اساس دسته‌بندی‌های محبوب
      for (const category of profile.preferences.favoriteCategories.slice(0, 2)) {
        const items = await this.prisma.menuItem.findMany({
          where: {
            category: { name: category },
            isAvailable: true,
            price: {
              gte: profile.preferences.priceRange.min,
              lte: profile.preferences.priceRange.max * 1.2 // اندکی بالاتر از بودجه
            }
          },
          take: 3,
          orderBy: { priority: 'desc' }
        });

        items.forEach(item => {
          recommendations.push({
            itemId: item.id,
            itemName: item.name,
            confidence: 0.85,
            reason: `بر اساس علاقه شما به دسته‌بندی ${category}`
          });
        });
      }

      // پیشنهاد بر اساس زمان سفارش
      if (profile.patterns.orderTimes.length > 0) {
        const currentHour = new Date().getHours();
        const isPreferredTime = profile.patterns.orderTimes.includes(currentHour);

        if (isPreferredTime) {
          // پیشنهاد غذاهای مناسب این زمان
          const timeBasedItems = await this.getTimeBasedRecommendations(currentHour);
          timeBasedItems.forEach(item => {
            recommendations.push({
              itemId: item.id,
              itemName: item.name,
              confidence: 0.75,
              reason: `مناسب برای زمان مورد علاقه شما (${currentHour}:00)`
            });
          });
        }
      }

      return recommendations.slice(0, 6); // حداکثر 6 پیشنهاد
    } catch (error) {
      console.error('Recommendation generation error:', error);
      return [];
    }
  }

  private async getTimeBasedRecommendations(hour: number): Promise<any[]> {
    let category = '';
    
    if (hour >= 6 && hour <= 11) {
      category = 'صبحانه';
    } else if (hour >= 11 && hour <= 15) {
      category = 'ناهار';
    } else if (hour >= 17 && hour <= 22) {
      category = 'شام';
    } else {
      category = 'میان‌وعده';
    }

    return await this.prisma.menuItem.findMany({
      where: {
        category: { name: category },
        isAvailable: true
      },
      take: 2,
      orderBy: { priority: 'desc' }
    });
  }

  private async generatePersonalizedPromotions(
    profile: CustomerBehaviorProfile, 
    insights: CustomerInsight
  ): Promise<PersonalizationData['promotions']> {
    const promotions: PersonalizationData['promotions'] = [];

    try {
      // تخفیف برای مشتریان VIP
      if (profile.segments.includes('VIP')) {
        promotions.push({
          type: 'discount',
          value: 15,
          description: 'تخفیف ویژه 15% برای مشتری VIP',
          validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });
      }

      // پیشنهاد برای مشتریان جدید
      if (profile.segments.includes('مشتری جدید')) {
        promotions.push({
          type: 'free_item',
          value: 1,
          description: 'نوشیدنی رایگان با اولین سفارش',
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });
      }

      // تخفیف بازگشت برای مشتریان در معرض ترک
      if (insights.score.churn_risk > 70) {
        promotions.push({
          type: 'discount',
          value: 20,
          description: 'بازگردید! تخفیف 20% برای سفارش بعدی',
          validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        });
      }

      // پیشنهاد ترکیبی برای مشتریان پرارزش
      if (profile.segments.includes('مشتری پرارزش')) {
        promotions.push({
          type: 'bundle',
          value: 25,
          description: 'پکیج ویژه با 25% تخفیف',
          validUntil: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
        });
      }

      return promotions;
    } catch (error) {
      console.error('Promotion generation error:', error);
      return [];
    }
  }

  private async generatePersonalizedMessages(
    profile: CustomerBehaviorProfile, 
    insights: CustomerInsight
  ): Promise<PersonalizationData['messages']> {
    const messages: PersonalizationData['messages'] = [];

    // پیام خوشامدگویی برای مشتریان جدید
    if (profile.segments.includes('مشتری جدید')) {
      messages.push({
        type: 'welcome',
        content: 'به خانواده رستوران ما خوش آمدید! امیدواریم تجربه خوشایندی داشته باشید.',
        priority: 1
      });
    }

    // پیام بازگشت برای مشتریان قدیمی
    if (insights.score.churn_risk > 50) {
      messages.push({
        type: 'return',
        content: 'دلتان برای طعم‌های خاص ما تنگ نشده؟ پیشنهادات ویژه‌ای برای شما داریم!',
        priority: 2
      });
    }

    // پیام ویژه برای مشتریان VIP
    if (profile.segments.includes('VIP')) {
      messages.push({
        type: 'special',
        content: 'عضو ویژه، منوی امروز ما شامل غذاهای مخصوص شماست.',
        priority: 3
      });
    }

    return messages;
  }

  // ===============================================
  // 🔍 Customer Insights & Analytics
  // ===============================================

  async generateCustomerInsights(customerId: string): Promise<CustomerInsight> {
    try {
      // بررسی کش
      if (this.insightCache.has(customerId)) {
        const cached = this.insightCache.get(customerId)!;
        return cached;
      }

      const behaviorProfile = await this.analyzeCustomerBehavior(customerId);
      const orders = await this.prisma.order.findMany({
        where: { customerId },
        orderBy: { createdAt: 'desc' },
        take: 50
      });

      const insights: CustomerInsight['insights'] = [];

      // تحلیل رفتار خرید
      const behaviorInsight = this.analyzePurchaseBehavior(orders, behaviorProfile);
      insights.push(...behaviorInsight);

      // تحلیل ریسک ترک
      const churnRisk = this.calculateChurnRisk(orders);
      if (churnRisk > 60) {
        insights.push({
          type: 'risk',
          title: 'ریسک ترک مشتری',
          description: `احتمال ${churnRisk}% برای ترک این مشتری وجود دارد`,
          confidence: 0.85,
          actionable: true,
          suggestedActions: [
            'ارسال پیشنهاد ویژه',
            'تماس شخصی',
            'دعوت به برنامه وفاداری'
          ]
        });
      }

      // تحلیل ارزش مادام‌العمر
      const lifetimeValue = this.calculateLifetimeValue(orders);
      if (lifetimeValue > 1000000) { // بیش از یک میلیون تومان
        insights.push({
          type: 'opportunity',
          title: 'مشتری با ارزش بالا',
          description: `ارزش مادام‌العمر: ${lifetimeValue.toLocaleString()} تومان`,
          confidence: 0.95,
          actionable: true,
          suggestedActions: [
            'ارتقا به برنامه VIP',
            'خدمات اختصاصی',
            'تخفیفات ویژه'
          ]
        });
      }

      // محاسبه امتیازها
      const scores = {
        loyalty: this.calculateLoyaltyScore(orders, behaviorProfile),
        satisfaction: this.calculateSatisfactionScore(orders),
        lifetime_value: lifetimeValue,
        churn_risk: churnRisk
      };

      // تحلیل روندها
      const trends = this.analyzeTrends(orders);

      const customerInsight: CustomerInsight = {
        customerId,
        insights,
        score: scores,
        trends
      };

      // ذخیره در کش
      this.insightCache.set(customerId, customerInsight);

      return customerInsight;
    } catch (error) {
      console.error('Customer insights generation error:', error);
      throw error;
    }
  }

  private analyzePurchaseBehavior(orders: any[], profile: CustomerBehaviorProfile): CustomerInsight['insights'] {
    const insights: CustomerInsight['insights'] = [];

    // تحلیل الگوی خرید
    if (profile.preferences.orderFrequency === 'high') {
      insights.push({
        type: 'behavior',
        title: 'مشتری فعال',
        description: 'این مشتری نرخ سفارش بالایی دارد و به طور منظم سفارش می‌دهد',
        confidence: 0.9,
        actionable: true,
        suggestedActions: ['ارائه برنامه وفاداری', 'تخفیفات حجمی']
      });
    }

    // تحلیل ترجیحات
    if (profile.preferences.favoriteCategories.length > 0) {
      insights.push({
        type: 'preference',
        title: 'ترجیحات مشخص',
        description: `علاقه ویژه به: ${profile.preferences.favoriteCategories.join(', ')}`,
        confidence: 0.8,
        actionable: true,
        suggestedActions: ['پیشنهاد غذاهای مشابه', 'اطلاع از منوی جدید']
      });
    }

    return insights;
  }

  private calculateChurnRisk(orders: any[]): number {
    if (orders.length === 0) return 100;

    const lastOrderDate = new Date(orders[0].createdAt);
    const daysSinceLastOrder = (Date.now() - lastOrderDate.getTime()) / (1000 * 60 * 60 * 24);

    // محاسبه ریسک بر اساس روزهای گذشته از آخرین سفارش
    if (daysSinceLastOrder < 7) return 10;
    if (daysSinceLastOrder < 14) return 25;
    if (daysSinceLastOrder < 30) return 45;
    if (daysSinceLastOrder < 60) return 70;
    return 90;
  }

  private calculateLifetimeValue(orders: any[]): number {
    return orders.reduce((total, order) => total + order.totalAmount, 0);
  }

  private calculateLoyaltyScore(orders: any[], profile: CustomerBehaviorProfile): number {
    let score = 0;

    // بر اساس تعداد سفارشات
    score += Math.min(orders.length * 2, 40);

    // بر اساس فراوانی سفارش
    if (profile.preferences.orderFrequency === 'high') score += 30;
    else if (profile.preferences.orderFrequency === 'medium') score += 20;
    else score += 10;

    // بر اساس مدت مشتری بودن
    if (orders.length > 0) {
      const firstOrderDate = new Date(orders[orders.length - 1].createdAt);
      const daysSinceFirst = (Date.now() - firstOrderDate.getTime()) / (1000 * 60 * 60 * 24);
      score += Math.min(daysSinceFirst / 10, 30);
    }

    return Math.min(score, 100);
  }

  private calculateSatisfactionScore(orders: any[]): number {
    // شبیه‌سازی امتیاز رضایت (در نسخه واقعی از نظرات و بازخوردها استفاده می‌شود)
    const baseScore = 75;
    const variance = Math.random() * 30 - 15; // +/- 15
    return Math.max(0, Math.min(100, baseScore + variance));
  }

  private analyzeTrends(orders: any[]): CustomerInsight['trends'] {
    if (orders.length < 3) {
      return {
        orderFrequency: 'stable',
        spendingPattern: 'stable',
        engagement: 'low'
      };
    }

    // تحلیل روند فراوانی سفارش
    const recentOrders = orders.slice(0, 5);
    const olderOrders = orders.slice(5, 10);
    
    const recentFreq = recentOrders.length;
    const olderFreq = olderOrders.length;
    
    const orderFrequency = recentFreq > olderFreq ? 'increasing' : 
                          recentFreq < olderFreq ? 'decreasing' : 'stable';

    // تحلیل روند مخارج
    const recentSpending = recentOrders.reduce((sum, order) => sum + order.totalAmount, 0) / recentOrders.length;
    const olderSpending = olderOrders.length > 0 ? 
      olderOrders.reduce((sum, order) => sum + order.totalAmount, 0) / olderOrders.length : recentSpending;
    
    const spendingPattern = recentSpending > olderSpending * 1.1 ? 'increasing' :
                           recentSpending < olderSpending * 0.9 ? 'decreasing' : 'stable';

    // تحلیل میزان تعامل
    const lastOrderDays = (Date.now() - new Date(orders[0].createdAt).getTime()) / (1000 * 60 * 60 * 24);
    const engagement = lastOrderDays < 7 ? 'high' : lastOrderDays < 30 ? 'medium' : 'low';

    return {
      orderFrequency,
      spendingPattern,
      engagement
    };
  }

  // ===============================================
  // 💾 Data Persistence
  // ===============================================

  private async saveBehaviorProfile(profile: CustomerBehaviorProfile): Promise<void> {
    try {
      // Convert to JSON-compatible object
      const profileData = JSON.parse(JSON.stringify(profile));
      
      await this.prisma.aIKnowledge.upsert({
        where: {
          id: `customer_behavior_${profile.customerId}`
        },
        update: {
          data: profileData,
          updatedAt: new Date()
        },
        create: {
          id: `customer_behavior_${profile.customerId}`,
          tenantId: 'self',
          type: 'CUSTOMER_BEHAVIOR',
          title: `Customer Behavior Profile: ${profile.customerId}`,
          data: profileData,
          language: 'fa',
          isActive: true,
          priority: 1
        }
      });
    } catch (error) {
      console.error('Behavior profile save error:', error);
    }
  }

  // ===============================================
  // 🧹 Cache Management
  // ===============================================

  clearCache(): void {
    this.behaviorCache.clear();
    this.segmentCache.clear();
    this.insightCache.clear();
  }

  async refreshCustomerData(customerId: string): Promise<void> {
    this.behaviorCache.delete(customerId);
    this.insightCache.delete(customerId);
    
    // بازسازی داده‌ها
    await this.analyzeCustomerBehavior(customerId);
    await this.generateCustomerInsights(customerId);
  }
}

// Singleton instance
let smartCustomerEngineInstance: SmartCustomerEngine | null = null;

export function getSmartCustomerEngine(): SmartCustomerEngine {
  if (!smartCustomerEngineInstance) {
    smartCustomerEngineInstance = new SmartCustomerEngine();
  }
  return smartCustomerEngineInstance;
}

export default SmartCustomerEngine;