'use client'

import { useState, useEffect } from 'react'
import { Modal, Rate, Input, Button, Typography, Divider, Card, App } from 'antd'
import { UserOutlined, HomeOutlined, MessageOutlined } from '@ant-design/icons'
import { apiPost } from '@/lib/api'

const { Title, Text } = Typography
const { TextArea } = Input

interface SurveyQuestion {
  id: string
  type: 'rating' | 'csat' | 'nps' | 'text' | 'multi'
  label: string
  options?: string[]
  required?: boolean
}

interface Survey {
  id: string
  title: string
  description?: string
  questions: SurveyQuestion[]
  trigger: 'order' | 'reservation' | 'always'
}

interface SurveyModalProps {
  visible: boolean
  onClose: () => void
  trigger: 'order' | 'reservation'
  contextId?: string // orderId or reservationId
  onSubmit?: () => void
}

export default function SurveyModal({ visible, onClose, trigger, contextId, onSubmit }: SurveyModalProps) {
  const { message } = App.useApp()
  const [survey, setSurvey] = useState<Survey | null>(null)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (visible) {
      fetchActiveSurvey()
    }
  }, [visible, trigger])

  const fetchActiveSurvey = async () => {
    try {
      setLoading(true)
      
      // Mock survey data - in real app, fetch from API
      const mockSurvey: Survey = {
        id: '1',
        title: trigger === 'order' ? 'نظر شما درباره سفارش' : 'نظر شما درباره رزرو',
        description: 'لطفاً چند دقیقه از وقت خود را برای ارائه بازخورد اختصاص دهید',
        trigger,
        questions: [
          {
            id: 'overall_rating',
            type: 'rating',
            label: trigger === 'order' ? 'رضایت کلی از سفارش' : 'رضایت کلی از تجربه رزرو',
            required: true
          },
          {
            id: 'food_quality',
            type: 'rating',
            label: 'کیفیت غذا',
            required: trigger === 'order'
          },
          {
            id: 'delivery_speed',
            type: 'rating',
            label: 'سرعت تحویل',
            required: trigger === 'order'
          },
          {
            id: 'service_quality',
            type: 'rating',
            label: 'کیفیت سرویس',
            required: true
          },
          {
            id: 'recommendation',
            type: 'nps',
            label: 'تا چه حد احتمال دارد ما را به دوستان خود پیشنهاد دهید؟',
            required: true
          },
          {
            id: 'feedback',
            type: 'text',
            label: 'نظرات و پیشنهادات (اختیاری)',
            required: false
          }
        ]
      }

      setSurvey(mockSurvey)
      
      // Initialize answers
      const initialAnswers: Record<string, any> = {}
      mockSurvey.questions.forEach(q => {
        if (q.type === 'rating') initialAnswers[q.id] = 0
        else if (q.type === 'nps') initialAnswers[q.id] = 0
        else initialAnswers[q.id] = ''
      })
      setAnswers(initialAnswers)
      
    } catch (error) {
      console.error('Error fetching survey:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }))
  }

  const submitSurvey = async () => {
    if (!survey) return

    // Validate required fields
    const missingRequired = survey.questions
      .filter(q => q.required)
      .find(q => {
        const answer = answers[q.id]
        return !answer || (typeof answer === 'string' && !answer.trim()) || (typeof answer === 'number' && answer === 0)
      })

    if (missingRequired) {
      message.error('لطفاً تمام فیلدهای اجباری را پر کنید')
      return
    }

    try {
      setSubmitting(true)
      
      const submissionData = {
        surveyId: survey.id,
        answers: survey.questions.map(q => ({
          questionId: q.id,
          value: answers[q.id]
        })),
        meta: {
          trigger,
          [trigger === 'order' ? 'orderId' : 'reservationId']: contextId,
          timestamp: new Date().toISOString()
        }
      }

      // In real app: await apiPost('/surveys/submit', submissionData)
      
      message.success('نظرات شما با موفقیت ثبت شد. متشکریم!')
      onSubmit?.()
      onClose()
      
    } catch (error) {
      console.error('Error submitting survey:', error)
      message.error('خطا در ثبت نظرات')
    } finally {
      setSubmitting(false)
    }
  }

  const renderQuestion = (question: SurveyQuestion) => {
    switch (question.type) {
      case 'rating':
        return (
          <div key={question.id} className="mb-6">
            <Text strong className="block mb-2">
              {question.label}
              {question.required && <span className="text-red-500 mr-1">*</span>}
            </Text>
            <Rate
              value={answers[question.id] || 0}
              onChange={(value) => handleAnswerChange(question.id, value)}
              character={<UserOutlined />}
              style={{ fontSize: '24px' }}
            />
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>خیلی بد</span>
              <span>عالی</span>
            </div>
          </div>
        )

      case 'nps':
        return (
          <div key={question.id} className="mb-6">
            <Text strong className="block mb-2">
              {question.label}
              {question.required && <span className="text-red-500 mr-1">*</span>}
            </Text>
            <div className="flex gap-1 flex-wrap">
              {Array.from({ length: 11 }, (_, i) => (
                <Button
                  key={i}
                  type={answers[question.id] === i ? 'primary' : 'default'}
                  onClick={() => handleAnswerChange(question.id, i)}
                  style={{ minWidth: '40px' }}
                >
                  {i}
                </Button>
              ))}
            </div>
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>اصلاً احتمال ندارد</span>
              <span>حتماً پیشنهاد می‌دهم</span>
            </div>
          </div>
        )

      case 'text':
        return (
          <div key={question.id} className="mb-6">
            <Text strong className="block mb-2">
              {question.label}
              {question.required && <span className="text-red-500 mr-1">*</span>}
            </Text>
            <TextArea
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              placeholder="نظرات خود را بنویسید..."
              rows={3}
            />
          </div>
        )

      default:
        return null
    }
  }

  if (!survey && !loading) return null

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <HomeOutlined className="text-red-500" />
          <span>{survey?.title || 'نظرسنجی'}</span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          انصراف
        </Button>,
        <Button 
          key="submit" 
          type="primary" 
          onClick={submitSurvey}
          loading={submitting}
          icon={<MessageOutlined />}
        >
          ارسال نظرات
        </Button>
      ]}
      width={600}
      centered
    >
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <Text type="secondary" className="mt-2 block">در حال بارگذاری...</Text>
        </div>
      ) : survey ? (
        <div>
          {survey.description && (
            <>
              <Text type="secondary">{survey.description}</Text>
              <Divider />
            </>
          )}
          
          <div className="max-h-96 overflow-y-auto">
            {survey.questions.map(renderQuestion)}
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

// Hook for triggering surveys
export const useSurveyTrigger = () => {
  const [surveyVisible, setSurveyVisible] = useState(false)
  const [surveyConfig, setSurveyConfig] = useState<{
    trigger: 'order' | 'reservation'
    contextId?: string
  }>({ trigger: 'order' })

  const triggerSurvey = (trigger: 'order' | 'reservation', contextId?: string) => {
    setSurveyConfig({ trigger, contextId })
    setSurveyVisible(true)
  }

  const closeSurvey = () => {
    setSurveyVisible(false)
  }

  return {
    surveyVisible,
    surveyConfig,
    triggerSurvey,
    closeSurvey
  }
}
