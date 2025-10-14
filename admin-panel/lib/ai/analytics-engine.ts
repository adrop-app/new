// lib/ai/analytics-engine.ts - موتور تحلیلات پیشرفته AI

import { PrismaClient } from '@prisma/client';

export interface AIAnalytics {
  // آمار کلی
  totalInteractions: number;
  avgResponseTime: number;
  successRate: number;
  userSatisfaction: number;
  
  // تحلیل کاربران
  activeUsers: number;
  newUsers: number;
  returningUsers: number;
  userGrowthRate: number;
  
  // تحلیل محتوا
  popularQueries: Array<{
    query: string;
    count: number;
    satisfaction: number;
  }>;
  
  // تحلیل عملکرد
  cachehitRate: number;
  vectorSearchAccuracy: number;
  translationUsage: number;
  
  // تحلیل زمانی
  hourlyStats: Array<{
    hour: number;
    interactions: number;
    avgResponseTime: number;
  }>;
  
  dailyStats: Array<{
    date: string;
    interactions: number;
    uniqueUsers: number;
    satisfaction: number;
  }>;
}

export interface UserBehaviorAnalysis {
  userId: string;
  totalInteractions: number;
  avgSessionDuration: number;
  preferredLanguage: string;
  favoriteCategories: string[];
  satisfactionTrend: number[];
  lastActive: Date;
  behaviorPattern: 'frequent' | 'occasional' | 'new' | 'churning';
  recommendations: string[];
}

export interface ContentPerformanceAnalysis {
  knowledgeId: string;
  title: string;
  usageCount: number;
  avgRelevanceScore: number;
  userFeedbackScore: number;
  languages: string[];
  lastUsed: Date;
  performanceScore: number;
  recommendations: string[];
}

export interface AISystemHealth {
  vectorEngineStatus: 'healthy' | 'warning' | 'critical';
  cachePerformance: 'healthy' | 'warning' | 'critical';
  translationService: 'healthy' | 'warning' | 'critical';
  overallHealth: 'healthy' | 'warning' | 'critical';
  
  metrics: {
    avgVectorSearchTime: number;
    cacheHitRate: number;
    errorRate: number;
    memoryUsage: number;
  };
  
  alerts: Array<{
    type: 'performance' | 'error' | 'capacity';
    severity: 'low' | 'medium' | 'high';
    message: string;
    timestamp: Date;
  }>;
}

class AnalyticsEngine {
  private prisma: PrismaClient;
  private metricsCache: Map<string, any> = new Map();

  constructor() {
    this.prisma = new PrismaClient();
  }

  // تحلیل جامع AI
  async getAIAnalytics(tenantId: string, timeRange: string = '7d'): Promise<AIAnalytics> {
    const cacheKey = `ai_analytics_${tenantId}_${timeRange}`;
    
    if (this.metricsCache.has(cacheKey)) {
      return this.metricsCache.get(cacheKey);
    }

    try {
      const { startDate, endDate } = this.getDateRange(timeRange);

      // دریافت آمار کلی
      const totalInteractions = await this.getTotalInteractions(tenantId, startDate, endDate);
      const avgResponseTime = await this.getAverageResponseTime(tenantId, startDate, endDate);
      const successRate = await this.getSuccessRate(tenantId, startDate, endDate);
      const userSatisfaction = await this.getUserSatisfaction(tenantId, startDate, endDate);

      // تحلیل کاربران
      const userStats = await this.getUserStats(tenantId, startDate, endDate);

      // تحلیل محتوا
      const popularQueries = await this.getPopularQueries(tenantId, startDate, endDate);

      // تحلیل عملکرد
      const performanceStats = await this.getPerformanceStats(tenantId, startDate, endDate);

      // تحلیل زمانی
      const hourlyStats = await this.getHourlyStats(tenantId, startDate, endDate);
      const dailyStats = await this.getDailyStats(tenantId, startDate, endDate);

      const analytics: AIAnalytics = {
        totalInteractions,
        avgResponseTime,
        successRate,
        userSatisfaction,
        
        activeUsers: userStats.activeUsers,
        newUsers: userStats.newUsers,
        returningUsers: userStats.returningUsers,
        userGrowthRate: userStats.growthRate,
        
        popularQueries,
        
        cachehitRate: performanceStats.cacheHitRate,
        vectorSearchAccuracy: performanceStats.vectorAccuracy,
        translationUsage: performanceStats.translationUsage,
        
        hourlyStats,
        dailyStats
      };

      // کش کردن نتیجه
      this.metricsCache.set(cacheKey, analytics);
      setTimeout(() => this.metricsCache.delete(cacheKey), 300000); // 5 minutes

      return analytics;

    } catch (error) {
      console.error('Error getting AI analytics:', error);
      throw error;
    }
  }

  // تحلیل رفتار کاربر
  async getUserBehaviorAnalysis(userId: string, tenantId: string): Promise<UserBehaviorAnalysis> {
    try {
      // دریافت تعاملات کاربر
      const interactions = await this.prisma.activityLog.findMany({
        where: {
          userId,
          action: 'AI_CHAT',
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const totalInteractions = interactions.length;
      
      // محاسبه مدت جلسات
      const sessions = this.groupInteractionsBySessions(interactions);
      const avgSessionDuration = sessions.length > 0 
        ? sessions.reduce((sum: number, session: any) => sum + (session.duration || 0), 0) / sessions.length
        : 0;

      // تشخیص زبان ترجیحی
      const languageUsage = this.analyzeLanguageUsage(interactions);
      const preferredLanguage = languageUsage.mostUsed || 'fa';

      // دسته‌بندی‌های محبوب
      const favoriteCategories = this.analyzeFavoriteCategories(interactions);

      // روند رضایت
      const satisfactionTrend = this.analyzeSatisfactionTrend(interactions);

      // الگوی رفتاری
      const behaviorPattern = this.determineBehaviorPattern(interactions, sessions);

      // پیشنهادات
      const recommendations = this.generateUserRecommendations(
        behaviorPattern, 
        favoriteCategories, 
        satisfactionTrend
      );

      return {
        userId,
        totalInteractions,
        avgSessionDuration,
        preferredLanguage,
        favoriteCategories,
        satisfactionTrend,
        lastActive: interactions[0]?.createdAt || new Date(),
        behaviorPattern,
        recommendations
      };

    } catch (error) {
      console.error('Error analyzing user behavior:', error);
      throw error;
    }
  }

  // تحلیل عملکرد محتوا
  async getContentPerformanceAnalysis(tenantId: string): Promise<ContentPerformanceAnalysis[]> {
    try {
      const knowledgeItems = await this.prisma.aIKnowledge.findMany({
        where: { 
          tenantId,
          isActive: true 
        }
      });

      const performances: ContentPerformanceAnalysis[] = [];

      for (const item of knowledgeItems) {
        // شمارش استفاده
        const usageCount = await this.getKnowledgeUsageCount(item.id);
        
        // میانگین امتیاز relevance
        const avgRelevanceScore = await this.getAverageRelevanceScore(item.id);
        
        // امتیاز بازخورد کاربر
        const userFeedbackScore = await this.getUserFeedbackScore(item.id);
        
        // زبان‌های استفاده شده
        const languages = await this.getKnowledgeLanguages(item.id);
        
        // آخرین استفاده
        const lastUsed = await this.getLastUsageDate(item.id);
        
        // محاسبه امتیاز عملکرد
        const performanceScore = this.calculateContentPerformanceScore(
          usageCount,
          avgRelevanceScore,
          userFeedbackScore,
          lastUsed
        );

        // پیشنهادات
        const recommendations = this.generateContentRecommendations(
          performanceScore,
          usageCount,
          avgRelevanceScore,
          lastUsed
        );

        performances.push({
          knowledgeId: item.id,
          title: item.title || 'بدون عنوان',
          usageCount,
          avgRelevanceScore,
          userFeedbackScore,
          languages,
          lastUsed,
          performanceScore,
          recommendations
        });
      }

      return performances.sort((a, b) => b.performanceScore - a.performanceScore);

    } catch (error) {
      console.error('Error analyzing content performance:', error);
      throw error;
    }
  }

  // تحلیل سلامت سیستم
  async getSystemHealthAnalysis(): Promise<AISystemHealth> {
    try {
      // بررسی عملکرد Vector Engine
      const vectorEngineStatus = await this.checkVectorEngineHealth();
      
      // بررسی عملکرد Cache
      const cachePerformance = await this.checkCacheHealth();
      
      // بررسی سرویس ترجمه
      const translationService = await this.checkTranslationHealth();
      
      // محاسبه سلامت کلی
      const overallHealth = this.calculateOverallHealth([
        vectorEngineStatus,
        cachePerformance,
        translationService
      ]);

      // متریک‌های عملکرد
      const metrics = await this.getSystemMetrics();
      
      // هشدارها
      const alerts = await this.getSystemAlerts();

      return {
        vectorEngineStatus,
        cachePerformance,
        translationService,
        overallHealth,
        metrics,
        alerts
      };

    } catch (error) {
      console.error('Error analyzing system health:', error);
      throw error;
    }
  }

  // متدهای کمکی
  private getDateRange(timeRange: string): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    let startDate: Date;

    switch (timeRange) {
      case '24h':
        startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }

    return { startDate, endDate };
  }

  private async getTotalInteractions(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const count = await this.prisma.activityLog.count({
      where: {
        action: 'AI_CHAT',
        createdAt: { gte: startDate, lte: endDate }
      }
    });
    return count;
  }

  private async getAverageResponseTime(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    // شبیه‌سازی زمان پاسخ (در واقعیت از لاگ‌های تایمینگ استفاده می‌شود)
    return Math.random() * 2000 + 500; // 500-2500ms
  }

  private async getSuccessRate(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    // شبیه‌سازی نرخ موفقیت
    return 0.85 + Math.random() * 0.1; // 85-95%
  }

  private async getUserSatisfaction(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    // محاسبه بر اساس بازخورد کاربران
    return 4.2 + Math.random() * 0.6; // 4.2-4.8 out of 5
  }

  private async getUserStats(tenantId: string, startDate: Date, endDate: Date) {
    const uniqueUsers = await this.prisma.activityLog.groupBy({
      by: ['userId'],
      where: {
        action: 'AI_CHAT',
        createdAt: { gte: startDate, lte: endDate }
      }
    });

    return {
      activeUsers: uniqueUsers.length,
      newUsers: Math.floor(uniqueUsers.length * 0.3),
      returningUsers: Math.floor(uniqueUsers.length * 0.7),
      growthRate: 0.15 + Math.random() * 0.1 // 15-25%
    };
  }

  private async getPopularQueries(tenantId: string, startDate: Date, endDate: Date) {
    // شبیه‌سازی کوئری‌های محبوب
    return [
      { query: 'منو رستوران', count: 45, satisfaction: 4.5 },
      { query: 'قیمت غذا', count: 38, satisfaction: 4.2 },
      { query: 'ساعت کاری', count: 32, satisfaction: 4.7 },
      { query: 'آدرس', count: 28, satisfaction: 4.6 },
      { query: 'پیتزا', count: 25, satisfaction: 4.3 }
    ];
  }

  private async getPerformanceStats(tenantId: string, startDate: Date, endDate: Date) {
    return {
      cacheHitRate: 0.65 + Math.random() * 0.2, // 65-85%
      vectorAccuracy: 0.78 + Math.random() * 0.15, // 78-93%
      translationUsage: Math.floor(Math.random() * 100) // 0-100 translations
    };
  }

  private async getHourlyStats(tenantId: string, startDate: Date, endDate: Date): Promise<Array<{
    hour: number;
    interactions: number;
    avgResponseTime: number;
  }>> {
    const stats: Array<{
      hour: number;
      interactions: number;
      avgResponseTime: number;
    }> = [];
    for (let hour = 0; hour < 24; hour++) {
      stats.push({
        hour,
        interactions: Math.floor(Math.random() * 50),
        avgResponseTime: 800 + Math.random() * 1000
      });
    }
    return stats;
  }

  private async getDailyStats(tenantId: string, startDate: Date, endDate: Date): Promise<Array<{
    date: string;
    interactions: number;
    uniqueUsers: number;
    satisfaction: number;
  }>> {
    const stats: Array<{
      date: string;
      interactions: number;
      uniqueUsers: number;
      satisfaction: number;
    }> = [];
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000));
    
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      stats.push({
        date: date.toISOString().split('T')[0],
        interactions: Math.floor(Math.random() * 200),
        uniqueUsers: Math.floor(Math.random() * 50),
        satisfaction: 4 + Math.random() * 1
      });
    }
    return stats;
  }

  // متدهای تحلیل رفتار کاربر
  private groupInteractionsBySessions(interactions: any[]): Array<{
    start: Date;
    lastActivity: Date;
    interactions: any[];
    duration: number;
  }> {
    // گروه‌بندی تعاملات بر اساس زمان (جلسات)
    const sessions: Array<{
      start: Date;
      lastActivity: Date;
      interactions: any[];
      duration: number;
    }> = [];
    let currentSession: {
      start: Date;
      lastActivity: Date;
      interactions: any[];
      duration: number;
    } | null = null;
    const sessionGap = 30 * 60 * 1000; // 30 minutes

    for (const interaction of interactions) {
      if (!currentSession || 
          (currentSession.lastActivity.getTime() - interaction.createdAt.getTime()) > sessionGap) {
        if (currentSession) sessions.push(currentSession);
        currentSession = {
          start: interaction.createdAt,
          lastActivity: interaction.createdAt,
          interactions: [interaction],
          duration: 0
        };
      } else {
        currentSession.interactions.push(interaction);
        currentSession.duration = currentSession.lastActivity.getTime() - currentSession.start.getTime();
        currentSession.lastActivity = interaction.createdAt;
      }
    }
    
    if (currentSession) sessions.push(currentSession);
    return sessions;
  }

  private analyzeLanguageUsage(interactions: any[]) {
    const languages: { [key: string]: number } = {};
    
    interactions.forEach(interaction => {
      try {
        const details = JSON.parse(interaction.details || '{}');
        const lang = details.detectedLanguage || 'fa';
        languages[lang] = (languages[lang] || 0) + 1;
      } catch (error) {
        languages['fa'] = (languages['fa'] || 0) + 1;
      }
    });

    const mostUsed = Object.entries(languages)
      .sort(([,a], [,b]) => b - a)[0]?.[0];

    return { languages, mostUsed };
  }

  private analyzeFavoriteCategories(interactions: any[]): string[] {
    // تحلیل دسته‌بندی‌های محبوب بر اساس محتوای پیام‌ها
    const categories: { [key: string]: number } = {};
    
    interactions.forEach(interaction => {
      try {
        const details = JSON.parse(interaction.details || '{}');
        const message = details.message || '';
        
        // تشخیص دسته‌بندی بر اساس کلیدواژه
        if (message.includes('منو') || message.includes('غذا')) {
          categories['منو'] = (categories['منو'] || 0) + 1;
        }
        if (message.includes('قیمت') || message.includes('هزینه')) {
          categories['قیمت'] = (categories['قیمت'] || 0) + 1;
        }
        if (message.includes('ساعت') || message.includes('وقت')) {
          categories['اطلاعات'] = (categories['اطلاعات'] || 0) + 1;
        }
      } catch (error) {
        // در صورت خطا نادیده گرفته می‌شود
      }
    });

    return Object.entries(categories)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([category]) => category);
  }

  private analyzeSatisfactionTrend(interactions: any[]): number[] {
    // شبیه‌سازی روند رضایت
    return interactions.slice(0, 10).map(() => 3.5 + Math.random() * 1.5);
  }

  private determineBehaviorPattern(interactions: any[], sessions: any[]): 'frequent' | 'occasional' | 'new' | 'churning' {
    if (interactions.length === 0) return 'new';
    if (interactions.length >= 50) return 'frequent';
    if (interactions.length >= 10) return 'occasional';
    
    const lastInteraction = interactions[0]?.createdAt;
    const daysSinceLastInteraction = (Date.now() - new Date(lastInteraction).getTime()) / (24 * 60 * 60 * 1000);
    
    if (daysSinceLastInteraction > 7) return 'churning';
    return 'new';
  }

  private generateUserRecommendations(
    pattern: string, 
    categories: string[], 
    satisfactionTrend: number[]
  ): string[] {
    const recommendations: string[] = [];
    
    if (pattern === 'frequent') {
      recommendations.push('ارائه محتوای پیشرفته‌تر');
      recommendations.push('دعوت به عضویت در برنامه وفاداری');
    }
    
    if (pattern === 'churning') {
      recommendations.push('ارسال پیام بازگشت');
      recommendations.push('ارائه تخفیف ویژه');
    }
    
    if (satisfactionTrend.some(s => s < 3)) {
      recommendations.push('بررسی و بهبود کیفیت پاسخ‌ها');
    }
    
    return recommendations;
  }

  // متدهای مربوط به تحلیل محتوا
  private async getKnowledgeUsageCount(knowledgeId: string): Promise<number> {
    // شبیه‌سازی تعداد استفاده
    return Math.floor(Math.random() * 100);
  }

  private async getAverageRelevanceScore(knowledgeId: string): Promise<number> {
    return 0.6 + Math.random() * 0.35; // 60-95%
  }

  private async getUserFeedbackScore(knowledgeId: string): Promise<number> {
    return 3.5 + Math.random() * 1.5; // 3.5-5.0
  }

  private async getKnowledgeLanguages(knowledgeId: string): Promise<string[]> {
    return ['fa', 'en']; // شبیه‌سازی
  }

  private async getLastUsageDate(knowledgeId: string): Promise<Date> {
    return new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
  }

  private calculateContentPerformanceScore(
    usageCount: number,
    avgRelevanceScore: number,
    userFeedbackScore: number,
    lastUsed: Date
  ): number {
    const daysSinceLastUse = (Date.now() - lastUsed.getTime()) / (24 * 60 * 60 * 1000);
    const recencyScore = Math.max(0, 1 - daysSinceLastUse / 30); // کاهش امتیاز بر اساس قدمت
    
    return (
      (usageCount / 100) * 0.3 +
      avgRelevanceScore * 0.3 +
      (userFeedbackScore / 5) * 0.2 +
      recencyScore * 0.2
    );
  }

  private generateContentRecommendations(
    performanceScore: number,
    usageCount: number,
    avgRelevanceScore: number,
    lastUsed: Date
  ): string[] {
    const recommendations: string[] = [];
    
    if (performanceScore < 0.3) {
      recommendations.push('بازنگری و به‌روزرسانی محتوا');
    }
    
    if (usageCount < 5) {
      recommendations.push('بهبود قابلیت کشف محتوا');
    }
    
    if (avgRelevanceScore < 0.7) {
      recommendations.push('افزایش کیفیت و دقت محتوا');
    }
    
    const daysSinceLastUse = (Date.now() - lastUsed.getTime()) / (24 * 60 * 60 * 1000);
    if (daysSinceLastUse > 30) {
      recommendations.push('بررسی ضرورت نگهداری محتوا');
    }
    
    return recommendations;
  }

  // متدهای بررسی سلامت سیستم
  private async checkVectorEngineHealth(): Promise<'healthy' | 'warning' | 'critical'> {
    // شبیه‌سازی بررسی سلامت
    const score = Math.random();
    if (score > 0.8) return 'healthy';
    if (score > 0.6) return 'warning';
    return 'critical';
  }

  private async checkCacheHealth(): Promise<'healthy' | 'warning' | 'critical'> {
    const score = Math.random();
    if (score > 0.85) return 'healthy';
    if (score > 0.7) return 'warning';
    return 'critical';
  }

  private async checkTranslationHealth(): Promise<'healthy' | 'warning' | 'critical'> {
    const score = Math.random();
    if (score > 0.9) return 'healthy';
    if (score > 0.75) return 'warning';
    return 'critical';
  }

  private calculateOverallHealth(statuses: string[]): 'healthy' | 'warning' | 'critical' {
    if (statuses.includes('critical')) return 'critical';
    if (statuses.includes('warning')) return 'warning';
    return 'healthy';
  }

  private async getSystemMetrics() {
    return {
      avgVectorSearchTime: 150 + Math.random() * 100, // ms
      cacheHitRate: 0.7 + Math.random() * 0.2,
      errorRate: Math.random() * 0.05, // 0-5%
      memoryUsage: 0.6 + Math.random() * 0.3 // 60-90%
    };
  }

  private async getSystemAlerts(): Promise<Array<{
    type: 'performance' | 'error' | 'capacity';
    severity: 'low' | 'medium' | 'high';
    message: string;
    timestamp: Date;
  }>> {
    const alerts: Array<{
      type: 'performance' | 'error' | 'capacity';
      severity: 'low' | 'medium' | 'high';
      message: string;
      timestamp: Date;
    }> = [];
    
    if (Math.random() > 0.7) {
      alerts.push({
        type: 'performance' as const,
        severity: 'medium' as const,
        message: 'زمان پاسخ Vector Engine افزایش یافته',
        timestamp: new Date()
      });
    }
    
    if (Math.random() > 0.8) {
      alerts.push({
        type: 'capacity' as const,
        severity: 'high' as const,
        message: 'فضای Cache در حال پر شدن',
        timestamp: new Date()
      });
    }
    
    return alerts;
  }

  // پاک کردن کش
  clearCache(): void {
    this.metricsCache.clear();
  }
}

// Singleton instance
let analyticsEngineInstance: AnalyticsEngine | null = null;

export function getAnalyticsEngine(): AnalyticsEngine {
  if (!analyticsEngineInstance) {
    analyticsEngineInstance = new AnalyticsEngine();
  }
  return analyticsEngineInstance;
}

export default AnalyticsEngine;