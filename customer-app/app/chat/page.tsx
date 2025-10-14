"use client"

import React, { useState, useEffect, useRef } from 'react'
import { Card, Input, Button, List, Typography, Avatar, Skeleton, message, Modal } from 'antd'
import {
  UserOutlined,
  RobotOutlined,
  SendOutlined,
  MessageOutlined,
  HistoryOutlined
} from '@ant-design/icons'
import { apiGet, apiPost } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'

const { Title, Text } = Typography
const { TextArea } = Input

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: string
  actions?: Array<{ key: string; title: string; payload?: any }>
  sources?: Array<{
    title: string
    url: string
  }>
}

interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  updatedAt: string
}

interface ApiResponse {
  success: boolean
  message?: string
  conversations?: Conversation[]
  messages?: ChatMessage[]
  data?: any
}

export default function ChatPage() {
  const { user } = useAuthStore()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<string | null>(null)
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversationsLoading, setConversationsLoading] = useState(false)
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Function to save chat log to admin panel
  const saveChatLog = async (message: string, response: string) => {
    try {
      await apiPost('/chat-logs', {
        customerId: user?.id,
        customerName: user?.name,
        customerPhone: user?.phone,
        message,
        response,
        channel: 'customer-app'
      })
    } catch (error) {
      console.error('Failed to save chat log:', error)
      // Don't show error to user as it's not critical for chat functionality
    }
  }

  useEffect(() => {
    loadConversations()
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'سلام! من دستیار هوشمند A-DROP هستم. چطور می‌توانم کمکتان کنم؟',
        createdAt: new Date().toISOString()
      }
    ])
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadConversations = async () => {
    try {
      setConversationsLoading(true)
      const response = await apiGet('/ai/conversations') as ApiResponse
      if (response.success) {
        setConversations(response.conversations || [])
      }
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setConversationsLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      createdAt: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setLoading(true)

    try {
      const response: any = await apiPost('/ai/chat', {
        message: inputMessage,
        responseLanguage: 'fa-IR',
        conversationId: currentConversation,
        context: {
          page: 'chat',
          timestamp: new Date().toISOString()
        }
      })

      const ok = response?.success === true || typeof response?.answer === 'string'
      if (!ok) throw new Error(response?.message || 'پاسخ نامعتبر است')

      const data = response?.data ?? response
      const reply = data.answer || data.reply || data.message || 'پاسخی دریافت نشد'
      const actions = (data?.meta?.suggestedActions || response?.meta?.suggestedActions || []) as Array<{ key: string; title: string; payload?: any }>

      const assistantMessage: ChatMessage = {
        id: (data.id as string) || Date.now().toString(),
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
        actions,
        sources: data.sources
      }

      setMessages(prev => [...prev, assistantMessage])
      
      // Save chat log to admin panel
      await saveChatLog(inputMessage, reply)
      
      if (data.conversationId && !currentConversation) {
        setCurrentConversation(data.conversationId)
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'متاسفانه خطایی رخ داده است. لطفاً دوباره تلاش کنید.',
        createdAt: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
      message.error('خطا در ارسال پیام')
    } finally {
      setLoading(false)
    }
  }

  const startNewConversation = () => {
    setCurrentConversation(null)
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'سلام! چطور می‌توانم کمکتان کنم؟',
        createdAt: new Date().toISOString()
      }
    ])
  }

  const loadConversation = async (conversationId: string) => {
    try {
      const response = await apiGet(`/ai/conversations/${conversationId}`) as ApiResponse
      if (response.success && response.data.messages) {
        setCurrentConversation(conversationId)
        setMessages(response.data.messages)
        setIsHistoryModalVisible(false)
      }
    } catch (error) {
      message.error('خطا در بارگذاری مکالمه')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div 
      className="chat-container"
      style={{ 
        height: window.innerWidth < 768 ? 'calc(100vh - 140px)' : '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        padding: window.innerWidth < 768 ? '8px' : '20px', 
        maxWidth: '800px', 
        margin: '0 auto' 
      }}
    >
      <Card style={{ marginBottom: '16px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Avatar
              size={48}
              style={{ backgroundColor: '#1890ff' }}
              icon={<RobotOutlined />}
            />
            <div>
              <Title level={4} style={{ margin: 0 }}>
                دستیار هوشمند A-DROP
              </Title>
              <Text type="secondary">آنلاین</Text>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              type="text"
              icon={<MessageOutlined />}
              onClick={startNewConversation}
            >
              گفتگوی جدید
            </Button>
            <Button
              type="text"
              icon={<HistoryOutlined />}
              onClick={() => setIsHistoryModalVisible(true)}
            >
              تاریخچه
            </Button>
          </div>
        </div>
      </Card>

      <Card style={{ flex: 1, overflow: 'hidden', marginBottom: '16px' }}>
        <div 
          className="chat-messages"
          style={{ 
            height: window.innerWidth < 768 ? '300px' : '400px', 
            overflowY: 'auto', 
            padding: window.innerWidth < 768 ? '8px 0' : '16px 0' 
          }}
        >
          {messages.map((msg) => (
            <div key={msg.id} style={{ marginBottom: '16px' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '8px',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
              }}>
                {msg.role === 'user' ? (
                  <Avatar 
                    size={32} 
                    icon={<UserOutlined />}
                    style={{ backgroundColor: '#52c41a' }}
                  />
                ) : (
                  <Avatar 
                    size={32} 
                    icon={<RobotOutlined />}
                    style={{ backgroundColor: '#1890ff' }}
                  />
                )}
                
                <div 
                  className="chat-message"
                  style={{ 
                    maxWidth: window.innerWidth < 768 ? '85%' : '70%',
                    backgroundColor: msg.role === 'user' ? '#e6f7ff' : '#f6f6f6',
                    padding: window.innerWidth < 768 ? '6px 10px' : '8px 12px',
                    borderRadius: '8px',
                    marginRight: msg.role === 'user' ? '0' : '8px',
                    marginLeft: msg.role === 'user' ? '8px' : '0',
                    fontSize: window.innerWidth < 768 ? '14px' : '16px'
                  }}
                >
                  <Text>{msg.content}</Text>
                  <div style={{ marginTop: '4px' }}>
                    <Text type="secondary" style={{ fontSize: '11px' }}>
                      {formatDate(msg.createdAt)}
                    </Text>
                  </div>
                  {msg.role === 'assistant' && Array.isArray(msg.actions) && msg.actions.length > 0 && (
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {msg.actions.map((act, idx) => (
                        <Button key={idx} size="small" onClick={async () => {
                          try {
                            if (act.key === 'service') {
                              await apiPost('/ai/tasks/create', { type: 'service', payload: act.payload })
                              message.success('درخواست خدمت ثبت شد')
                            } else {
                              // create order directly via AI order API with minimal items
                              const items = (act.payload?.items || act.payload?.itemsHint || [])
                                .slice(0, 5)
                                .map((i:any) => ({ id: i.id, quantity: i.qty || 1 }))
                              if (!items.length) throw new Error('آیتمی برای سفارش یافت نشد')
                              await apiPost('/ai/orders/create', { items, customer: {}, type: 'dine-in' })
                              message.success('پیش‌نویس سفارش ثبت شد')
                            }
                          } catch (err) {
                            message.error('ثبت عملیات ناموفق بود')
                          }
                        }}>
                          {act.title || 'اقدام'}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '16px' 
            }}>
              <Avatar 
                size={32} 
                icon={<RobotOutlined />}
                style={{ backgroundColor: '#1890ff' }}
              />
              <div style={{ 
                backgroundColor: '#f6f6f6', 
                padding: '8px 12px', 
                borderRadius: '8px' 
              }}>
                <Skeleton active paragraph={{ rows: 1, width: '100%' }} title={false} />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </Card>

      <Card>
        <div style={{ display: 'flex', gap: '8px' }}>
          <TextArea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="پیام خود را به فارسی بنویسید..."
            autoSize={{ minRows: 1, maxRows: 4 }}
            style={{ flex: 1 }}
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={sendMessage}
            loading={loading}
            disabled={!inputMessage.trim()}
            style={{ alignSelf: 'flex-end' }}
          >
            ارسال
          </Button>
        </div>
      </Card>

      <Modal
        title="تاریخچه گفتگوها"
        open={isHistoryModalVisible}
        onCancel={() => setIsHistoryModalVisible(false)}
        footer={null}
        width={500}
      >
        <List
          loading={conversationsLoading}
          dataSource={conversations}
          renderItem={(conversation) => (
            <List.Item
              onClick={() => loadConversation(conversation.id)}
              style={{ cursor: 'pointer' }}
              actions={[
                <Button
                  key="load"
                  type="link"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation()
                    loadConversation(conversation.id)
                  }}
                >
                  بارگذاری
                </Button>
              ]}
            >
              <List.Item.Meta
                title={conversation.title}
                description={
                  <div>
                    <Text type="secondary">{formatDate(conversation.updatedAt)}</Text>
                  </div>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: 'گفتگویی یافت نشد' }}
        />
      </Modal>
    </div>
  )
}