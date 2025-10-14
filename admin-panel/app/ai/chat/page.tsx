'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Input,
  Button,
  Space,
  message,
  Avatar,
  Spin,
  Row,
  Col,
  Select,
  Tag
} from 'antd';
import { 
  SendOutlined,
  RobotOutlined,
  UserOutlined,
  ClearOutlined,
  GlobalOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface ChatMessage {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
  language?: string;
}

const languages = [
  { value: 'fa', label: '🇮🇷 فارسی' },
  { value: 'en', label: '🇺🇸 انگلیسی' },
  { value: 'ar', label: '🇸🇦 عربی' },
  { value: 'tr', label: '🇹🇷 ترکی' },
  { value: 'fr', label: '🇫🇷 فرانسوی' },
  { value: 'de', label: '🇩🇪 آلمانی' },
  { value: 'es', label: '🇪🇸 اسپانیایی' },
  { value: 'it', label: '🇮🇹 ایتالیایی' },
  { value: 'ru', label: '🇷🇺 روسی' },
  { value: 'zh', label: '🇨🇳 چینی' },
  { value: 'ja', label: '🇯🇵 ژاپنی' },
  { value: 'ko', label: '🇰🇷 کره‌ای' }
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: 'سلام! من دستیار هوشمند رستوران هستم. چطور می‌تونم کمکتون کنم؟',
      isBot: true,
      timestamp: new Date(),
      language: 'fa'
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('fa');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: currentMessage,
      isBot: false,
      timestamp: new Date(),
      language: selectedLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: currentMessage,
          language: selectedLanguage,
          context: 'restaurant'
        })
      });

      if (response.ok) {
        const data = await response.json();
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: data.response || 'متاسفانه نتوانستم پاسخی تولید کنم.',
          isBot: true,
          timestamp: new Date(),
          language: data.language || selectedLanguage
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error('خطا در ارتباط با سرور');
      }
    } catch (error) {
      message.error('خطا در ارسال پیام');
      console.error('Chat error:', error);
      
      // پاسخ پیشفرض در صورت خطا
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: 'متاسفانه در حال حاضر مشکلی در سیستم وجود دارد. لطفاً بعداً تلاش کنید.',
        isBot: true,
        timestamp: new Date(),
        language: selectedLanguage
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        content: 'سلام! من دستیار هوشمند رستوران هستم. چطور می‌تونم کمکتون کنم؟',
        isBot: true,
        timestamp: new Date(),
        language: 'fa'
      }
    ]);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fa-IR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="p-6 h-screen flex flex-col">
      <div className="mb-6">
        <Title level={2}>
          <RobotOutlined className="ml-2" />
          چت هوشمند AI
        </Title>
        <Text type="secondary">
          گفتگو با دستیار هوشمند رستوران با پشتیبانی از 12 زبان
        </Text>
      </div>

      <Row gutter={16} className="flex-1 overflow-hidden">
        <Col span={18}>
          <Card 
            className="h-full flex flex-col"
            title={
              <div className="flex justify-between items-center">
                <Space>
                  <RobotOutlined />
                  <span>گفتگو</span>
                  <Tag color="green">آنلاین</Tag>
                </Space>
                <Space>
                  <Select
                    value={selectedLanguage}
                    onChange={setSelectedLanguage}
                    style={{ width: 140 }}
                    size="small"
                  >
                    {languages.map(lang => (
                      <Select.Option key={lang.value} value={lang.value}>
                        {lang.label}
                      </Select.Option>
                    ))}
                  </Select>
                  <Button 
                    type="text" 
                    icon={<ClearOutlined />}
                    onClick={clearChat}
                    size="small"
                  >
                    پاک کردن
                  </Button>
                </Space>
              </div>
            }
          >
            <div className="flex-1 overflow-y-auto mb-4" style={{ height: 'calc(100vh - 350px)' }}>
              <div className="space-y-4">
                {messages.map((message) => (
                  <div 
                    key={message.id}
                    className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-xs lg:max-w-md ${message.isBot ? 'flex-row' : 'flex-row-reverse space-x-reverse'}`}>
                      <Avatar 
                        size="small"
                        icon={message.isBot ? <RobotOutlined /> : <UserOutlined />}
                        style={{ 
                          backgroundColor: message.isBot ? '#1890ff' : '#52c41a',
                          flexShrink: 0
                        }}
                      />
                      <div 
                        className={`rounded-lg p-3 ${
                          message.isBot 
                            ? 'bg-gray-100 text-gray-800' 
                            : 'bg-blue-500 text-white'
                        }`}
                      >
                        <div className="text-sm">{message.content}</div>
                        <div className={`text-xs mt-1 ${message.isBot ? 'text-gray-500' : 'text-blue-100'}`}>
                          {formatTime(message.timestamp)}
                          {message.language && message.language !== 'fa' && (
                            <Tag className="ml-1" style={{ fontSize: '10px' }}>
                              {languages.find(l => l.value === message.language)?.label}
                            </Tag>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="flex items-center space-x-2">
                      <Avatar 
                        size="small"
                        icon={<RobotOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                      />
                      <div className="bg-gray-100 rounded-lg p-3">
                        <Spin size="small" />
                        <span className="ml-2 text-gray-600">در حال تایپ...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
            
            <div className="border-t pt-4">
              <Space.Compact style={{ width: '100%' }}>
                <TextArea
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  placeholder="پیام خود را بنویسید..."
                  autoSize={{ minRows: 1, maxRows: 3 }}
                  onPressEnter={(e) => {
                    if (!e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  disabled={loading}
                />
                <Button 
                  type="primary" 
                  icon={<SendOutlined />}
                  onClick={sendMessage}
                  loading={loading}
                  disabled={!currentMessage.trim()}
                />
              </Space.Compact>
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card title="راهنما و نکات" className="h-full">
            <div className="space-y-4">
              <div>
                <Title level={5}>
                  <GlobalOutlined className="ml-1" />
                  زبان‌های پشتیبانی شده
                </Title>
                <div className="grid grid-cols-2 gap-1">
                  {languages.slice(0, 6).map(lang => (
                    <Tag key={lang.value} className="mb-1">
                      {lang.label.split(' ')[0]}
                    </Tag>
                  ))}
                </div>
              </div>

              <div>
                <Title level={5}>نمونه سوالات</Title>
                <div className="space-y-2">
                  <Button 
                    type="text" 
                    size="small" 
                    block 
                    className="text-right"
                    onClick={() => setCurrentMessage('منوی امروز چیست؟')}
                  >
                    منوی امروز چیست؟
                  </Button>
                  <Button 
                    type="text" 
                    size="small" 
                    block 
                    className="text-right"
                    onClick={() => setCurrentMessage('چطور رزرو کنم؟')}
                  >
                    چطور رزرو کنم؟
                  </Button>
                  <Button 
                    type="text" 
                    size="small" 
                    block 
                    className="text-right"
                    onClick={() => setCurrentMessage('ساعت کاری رستوران؟')}
                  >
                    ساعت کاری رستوران؟
                  </Button>
                </div>
              </div>

              <div>
                <Title level={5}>ویژگی‌ها</Title>
                <ul className="text-sm space-y-1">
                  <li>• پشتیبانی از 12 زبان</li>
                  <li>• ترجمه خودکار</li>
                  <li>• پاسخ‌های شخصی‌سازی شده</li>
                  <li>• یادگیری از مکالمات</li>
                </ul>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}