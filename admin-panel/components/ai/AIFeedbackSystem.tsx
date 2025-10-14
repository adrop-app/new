'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import { Progress } from '../ui/progress'
import { 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  TrendingUp,
  BarChart3,
  Users,
  Search,
  Heart,
  Send
} from '../ui/icons'

interface FeedbackProps {
  tenantId: string
  userId: string
  conversationId?: string
  orderId?: string
  context?: {
    aiResponse?: string
    userMessage?: string
    orderItems?: any[]
  }
  onFeedbackSubmitted?: (feedback: any) => void
}

interface FeedbackTrends {
  averageRating: number
  totalFeedbacks: number
  sentimentDistribution: {
    positive: number
    negative: number
    neutral: number
  }
  categoryBreakdown: Map<string, number>
}

export default function AIFeedbackSystem({ 
  tenantId, 
  userId, 
  conversationId, 
  orderId, 
  context,
  onFeedbackSubmitted 
}: FeedbackProps) {
  const [activeTab, setActiveTab] = useState<'feedback' | 'insights' | 'trends'>('feedback')
  const [rating, setRating] = useState(0)
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackType, setFeedbackType] = useState<'conversation' | 'order' | 'general' | 'suggestion'>('conversation')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [trends, setTrends] = useState<FeedbackTrends | null>(null)
  const [insights, setInsights] = useState<any[]>([])

  // ارسال بازخورد
  const submitFeedback = async () => {
    if (!rating || !feedbackText.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/ai/learning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_feedback',
          data: {
            type: feedbackType,
            rating,
            feedback: feedbackText,
            conversationId,
            orderId,
            context,
            category: feedbackType,
            language: 'fa',
            metadata: {
              userAgent: navigator.userAgent,
              timestamp: Date.now()
            }
          }
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setSubmitted(true)
        onFeedbackSubmitted?.(result)
        
        // پاک کردن فرم
        setRating(0)
        setFeedbackText('')
        
        // نمایش پیام تشکر
        setTimeout(() => setSubmitted(false), 3000)
      }
    } catch (error) {
      console.error('Feedback submission error:', error)
    }
    setLoading(false)
  }

  // دریافت روندهای بازخورد
  const loadFeedbackTrends = async () => {
    try {
      const response = await fetch('/api/ai/learning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_feedback_trends',
          timeRange: 7
        })
      })

      const result = await response.json()
      if (result.success) {
        setTrends(result.trends)
      }
    } catch (error) {
      console.error('Error loading trends:', error)
    }
  }

  // دریافت نکات یادگیری
  const loadLearningInsights = async () => {
    try {
      const response = await fetch('/api/ai/learning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_learning_insights'
        })
      })

      const result = await response.json()
      if (result.success) {
        setInsights(result.insights)
      }
    } catch (error) {
      console.error('Error loading insights:', error)
    }
  }

  useEffect(() => {
    if (activeTab === 'trends') {
      loadFeedbackTrends()
    } else if (activeTab === 'insights') {
      loadLearningInsights()
    }
  }, [activeTab])

  // رندر ستاره‌های امتیاز
  const renderStars = () => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-8 h-8 cursor-pointer transition-colors ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300 hover:text-yellow-300'
            }`}
            onClick={() => setRating(star)}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* تب‌ها */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <Button
          variant={activeTab === 'feedback' ? 'default' : 'secondary'}
          onClick={() => setActiveTab('feedback')}
          className="flex-1"
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          بازخورد
        </Button>
        <Button
          variant={activeTab === 'insights' ? 'default' : 'secondary'}
          onClick={() => setActiveTab('insights')}
          className="flex-1"
        >
          <Search className="w-4 h-4 mr-2" />
          یادگیری AI
        </Button>
        <Button
          variant={activeTab === 'trends' ? 'default' : 'secondary'}
          onClick={() => setActiveTab('trends')}
          className="flex-1"
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          روندها
        </Button>
      </div>

      {/* محتوای تب فعال */}
      {activeTab === 'feedback' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              نظر شما برای ما مهم است
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {submitted ? (
              <div className="text-center py-8">
                <ThumbsUp className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-green-600 mb-2">
                  بازخورد شما ثبت شد!
                </h3>
                <p className="text-gray-600">
                  از وقتی که گذاشتید متشکریم. نظرات شما به بهبود سیستم کمک می‌کند.
                </p>
              </div>
            ) : (
              <>
                {/* نوع بازخورد */}
                <div>
                  <label className="block text-sm font-medium mb-2">نوع بازخورد</label>
                  <div className="flex gap-2">
                    {[
                      { key: 'conversation', label: 'گفتگو با AI', icon: MessageCircle },
                      { key: 'order', label: 'فرآیند سفارش', icon: Star },
                      { key: 'general', label: 'عمومی', icon: Users },
                      { key: 'suggestion', label: 'پیشنهاد', icon: Heart }
                    ].map(({ key, label, icon: Icon }) => (
                      <Button
                        key={key}
                        variant={feedbackType === key ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFeedbackType(key as any)}
                        className="flex items-center gap-1"
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* امتیاز */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    امتیاز شما ({rating}/5)
                  </label>
                  {renderStars()}
                  {rating > 0 && (
                    <p className="text-sm text-gray-600 mt-1">
                      {rating === 1 && 'خیلی بد'}
                      {rating === 2 && 'بد'}
                      {rating === 3 && 'متوسط'}
                      {rating === 4 && 'خوب'}
                      {rating === 5 && 'عالی'}
                    </p>
                  )}
                </div>

                {/* متن بازخورد */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    نظر خود را بنویسید
                  </label>
                  <Textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="لطفاً تجربه خود را با ما به اشتراک بگذارید..."
                    rows={4}
                    className="resize-none"
                  />
                </div>

                {/* context اضافی */}
                {context && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <h4 className="font-medium text-sm mb-2">اطلاعات مرتبط:</h4>
                    {context.userMessage && (
                      <div className="text-sm mb-1">
                        <span className="font-medium">پیام شما:</span> {context.userMessage}
                      </div>
                    )}
                    {context.aiResponse && (
                      <div className="text-sm">
                        <span className="font-medium">پاسخ AI:</span> {context.aiResponse.slice(0, 100)}...
                      </div>
                    )}
                  </div>
                )}

                {/* دکمه ارسال */}
                <Button 
                  onClick={submitFeedback}
                  disabled={!rating || !feedbackText.trim() || loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? 'در حال ارسال...' : 'ارسال بازخورد'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'insights' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                یادگیری‌های اخیر
              </CardTitle>
            </CardHeader>
            <CardContent>
              {insights.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>هنوز یادگیری جدیدی ثبت نشده</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {insights.slice(0, 5).map((insight, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {insight.type}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          اولویت: {insight.priority}
                        </span>
                      </div>
                      <h4 className="font-medium text-sm mb-1">{insight.title}</h4>
                      <p className="text-xs text-gray-600">
                        {insight.category} • {insight.language}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                بهبودهای پیشنهادی
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  'بهبود درک زبان طبیعی',
                  'تسریع زمان پاسخ‌دهی',
                  'دقت بیشتر در پیشنهادات',
                  'پشتیبانی از زبان‌های بیشتر'
                ].map((improvement, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm">{improvement}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'trends' && trends && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* میانگین امتیاز */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Star className="w-5 h-5" />
                میانگین امتیاز
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {trends.averageRating.toFixed(1)}
                </div>
                <div className="flex justify-center mb-2">
                  {renderStars()}
                </div>
                <p className="text-sm text-gray-600">
                  از {trends.totalFeedbacks} بازخورد
                </p>
              </div>
            </CardContent>
          </Card>

          {/* توزیع احساسات */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="w-5 h-5" />
                تحلیل احساسات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <ThumbsUp className="w-4 h-4 text-green-500" />
                  مثبت
                </span>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={(trends.sentimentDistribution.positive / trends.totalFeedbacks) * 100} 
                    className="w-20 h-2"
                  />
                  <span className="text-sm font-medium">
                    {trends.sentimentDistribution.positive}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-gray-500" />
                  خنثی
                </span>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={(trends.sentimentDistribution.neutral / trends.totalFeedbacks) * 100} 
                    className="w-20 h-2"
                  />
                  <span className="text-sm font-medium">
                    {trends.sentimentDistribution.neutral}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <ThumbsDown className="w-4 h-4 text-red-500" />
                  منفی
                </span>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={(trends.sentimentDistribution.negative / trends.totalFeedbacks) * 100} 
                    className="w-20 h-2"
                  />
                  <span className="text-sm font-medium">
                    {trends.sentimentDistribution.negative}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* آمار کلی */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="w-5 h-5" />
                آمار هفته
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {trends.totalFeedbacks}
                </div>
                <p className="text-sm text-gray-600">کل بازخوردها</p>
              </div>
              
              <Separator />
              
              <div className="text-center">
                <div className="text-xl font-bold text-blue-600">
                  {Math.round((trends.sentimentDistribution.positive / trends.totalFeedbacks) * 100)}%
                </div>
                <p className="text-sm text-gray-600">رضایت کاربران</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}