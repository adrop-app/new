"use client"

import React, { useState, useRef, useEffect } from 'react'
import { Card, Input, Button, Typography, Space, Avatar, Spin, Alert, App, List, Tag, Row, Col } from 'antd'
import { RobotOutlined, UserOutlined, SendOutlined, MessageOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { apiPost, apiGet, API_ENDPOINTS } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'

const { Title, Text } = Typography
const { TextArea } = Input

interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  sessionId?: string
}

interface AIResponse {
  answer: string
  actions?: string[]
  rows?: any[]
  usage?: { tokens: number }
  meta?: any
}

interface QuickSuggestion {
  id: string
  text: string
  category: string
}

interface AIConfig {
  quickSuggestions: QuickSuggestion[]
  welcomeMessage: string
  enableSuggestions: boolean
  typingIndicator: boolean
}

export default function AIPage() {
  const { message } = App.useApp()
  const { user } = useAuthStore()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>()
  const [aiConfig, setAiConfig] = useState<AIConfig | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Generate session ID and load AI config on component mount
  useEffect(() => {
    setSessionId(`customer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
    loadAIConfig()
  }, [])

  const loadAIConfig = async () => {
    try {
      const response = await fetch(`http://localhost:3000${API_ENDPOINTS.AI_CONFIG}`)
      const data = await response.json()
      if (data.success) {
        setAiConfig(data.config)
        
        // Add welcome message if configured
        if (data.config.welcomeMessage) {
          const welcomeMsg: ChatMessage = {
            id: `welcome_${Date.now()}`,
            type: 'ai',
            content: data.config.welcomeMessage,
            timestamp: new Date(),
            sessionId
          }
          setMessages([welcomeMsg])
        }
      }
    } catch (error) {
      console.error('Error loading AI config:', error)
    }
  }

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (messageText?: string) => {
    const textToSend = messageText || input.trim()
    if (!textToSend || loading) return

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      type: 'user',
      content: textToSend,
      timestamp: new Date(),
      sessionId
    }

    setMessages(prev => [...prev, userMessage])
    if (!messageText) setInput('') // Only clear input if not from suggestion
    setLoading(true)
    
    // Show typing indicator if enabled
    if (aiConfig?.typingIndicator) {
      setIsTyping(true)
    }

    try {
      // Send to admin panel AI chat endpoint - using full URL for CORS
      const response = await fetch(`http://localhost:3000${API_ENDPOINTS.AI_CHAT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'http://localhost:3300'
        },
        body: JSON.stringify({
          message: textToSend,
          role: 'customer',
          channel: 'customer',
          sessionId,
          userId: user?.id || 'anonymous',
          userName: user?.name || 'مهمان',
          userPhone: user?.phone,
          userEmail: user?.email,
          tenantId: 'default'
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()

      // Remove typing indicator
      setIsTyping(false)

      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        type: 'ai',
        content: data.answer || 'متأسفانه نتوانستم پاسخ مناسبی تولید کنم.',
        timestamp: new Date(),
        sessionId
      }

      setMessages(prev => [...prev, aiMessage])

      // Show suggested actions if available
      if (data.actions && data.actions.length > 0) {
        message.info(`اقدامات پیشنهادی: ${data.actions.join(', ')}`)
      }

    } catch (error: any) {
      console.error('AI Chat Error:', error)
      
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        type: 'ai',
        content: 'متأسفانه در حال حاضر امکان پاسخگوی ندارم. لطفاً بعداً تلاش کنید.',
        timestamp: new Date(),
        sessionId
      }

      setMessages(prev => [...prev, errorMessage])
      message.error('خطا در ارتباط با هوش مصنوعی')
    } finally {
      setLoading(false)
      setIsTyping(false)
    }
  }

  const handleSendClick = () => {
    sendMessage()
  }

  const handleSuggestionClick = (suggestion: QuickSuggestion) => {
    sendMessage(suggestion.text)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendClick()
    }
  }

  const clearChat = () => {
    setMessages([])
    setSessionId(`customer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
    // Re-add welcome message if configured
    if (aiConfig?.welcomeMessage) {
      const welcomeMsg: ChatMessage = {
        id: `welcome_${Date.now()}`,
        type: 'ai',
        content: aiConfig.welcomeMessage,
        timestamp: new Date(),
        sessionId
      }
      setMessages([welcomeMsg])
    }
  }

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      menu: 'blue',
      info: 'green',
      recommendation: 'orange',
      help: 'purple',
      contact: 'red',
      delivery: 'cyan'
    }
    return colors[category] || 'default'
  }

  const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
      menu: 'منو',
      info: 'اطلاعات',
      recommendation: 'پیشنهاد',
      help: 'راهنما',
      contact: 'تماس',
      delivery: 'پیک'
    }
    return labels[category] || category
  }

  return (
    <div style={{ minHeight: '100vh', padding: '20px', background: '#f5f5f5' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Header */}
        <Card style={{ marginBottom: 20 }}>
          <Space align="center">
            <Avatar size={48} icon={<RobotOutlined />} style={{ backgroundColor: '#1890ff' }} />
            <div>
              <Title level={3} style={{ margin: 0 }}>دستیار هوشمند رستوران</Title>
              <Text type="secondary">
                از منو، سفارش، ساعات کاری و سایر موارد بپرسید
              </Text>
            </div>
          </Space>
          
          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <Button size="small" onClick={clearChat}>
              پاک کردن مکالمه
            </Button>
          </div>
        </Card>

        {/* Quick Suggestions */}
        {aiConfig?.enableSuggestions && aiConfig.quickSuggestions && messages.length <= 1 && (
          <Card title={<><QuestionCircleOutlined /> پیشنهادات سریع</>} style={{ marginBottom: 20 }}>
            <Row gutter={[8, 8]}>
              {aiConfig.quickSuggestions.map((suggestion) => (
                <Col key={suggestion.id} xs={24} sm={12} md={8}>
                  <Button
                    block
                    size="small"
                    onClick={() => handleSuggestionClick(suggestion)}
                    disabled={loading}
                    style={{ textAlign: 'right', height: 'auto', padding: '8px 12px' }}
                  >
                    <Space>
                      <Tag color={getCategoryColor(suggestion.category)}>
                        {getCategoryLabel(suggestion.category)}
                      </Tag>
                      <span>{suggestion.text}</span>
                    </Space>
                  </Button>
                </Col>
              ))}
            </Row>
          </Card>
        )}

        {/* Chat Messages */}
        <Card 
          title={<><MessageOutlined /> مکالمه</>}
          style={{ marginBottom: 20, minHeight: 400, maxHeight: 600, overflow: 'hidden' }}
        >
          <div style={{ height: 400, overflowY: 'auto', padding: '0 8px' }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                <RobotOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                <div>سلام! چطور می‌تونم کمکتون کنم؟</div>
                <div style={{ fontSize: 12, marginTop: 8 }}>
                  می‌تونید از منو، قیمت‌ها، ساعات کاری و سفارش بپرسید
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start',
                  marginBottom: 16,
                }}
              >
                <div style={{ maxWidth: '70%' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: 4,
                      flexDirection: msg.type === 'user' ? 'row-reverse' : 'row',
                      gap: 8,
                    }}
                  >
                    <Avatar
                      size="small"
                      icon={msg.type === 'user' ? <UserOutlined /> : <RobotOutlined />}
                      style={{
                        backgroundColor: msg.type === 'user' ? '#52c41a' : '#1890ff',
                      }}
                    />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {msg.timestamp.toLocaleTimeString('fa-IR')}
                    </Text>
                  </div>
                  
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      backgroundColor: msg.type === 'user' ? '#e6f7ff' : '#f6ffed',
                      border: `1px solid ${msg.type === 'user' ? '#91d5ff' : '#b7eb8f'}`,
                      textAlign: msg.type === 'user' ? 'right' : 'left',
                    }}
                  >
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <Spin size="small" />
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  در حال تولید پاسخ...
                </Text>
              </div>
            )}

            {isTyping && !loading && (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  هوش مصنوعی در حال تایپ...
                </Text>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </Card>

        {/* Input Area */}
        <Card>
          <Space.Compact style={{ width: '100%' }}>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="پیام خود را اینجا بنویسید... (Enter برای ارسال)"
              autoSize={{ minRows: 1, maxRows: 3 }}
              disabled={loading}
              style={{ resize: 'none' }}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSendClick}
              loading={loading}
              disabled={!input.trim()}
              style={{ height: 'auto', minHeight: 32 }}
            >
              ارسال
            </Button>
          </Space.Compact>
        </Card>
      </div>
    </div>
  )
}