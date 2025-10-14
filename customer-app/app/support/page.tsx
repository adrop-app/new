'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, List, Input, Form, Typography, Row, Col, Tag, Modal, Tabs, Empty, Avatar, Divider, Space, App } from 'antd';
import { 
  CustomerServiceOutlined, 
  PlusOutlined, 
  MessageOutlined,
  QuestionCircleOutlined,
  SendOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { apiGet, apiPost, API_ENDPOINTS } from '@/lib/api';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface Ticket {
  id: string;
  subject: string;
  status: 'open' | 'pending' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  lastReply?: string;
  messagesCount: number;
}

interface TicketMessage {
  id: string;
  content: string;
  isFromCustomer: boolean;
  createdAt: string;
  attachments?: string[];
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful: number;
}

export default function SupportPage() {
  const { message } = App.useApp()
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [ticketMessages, setTicketMessages] = useState<TicketMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isMessagesModalVisible, setIsMessagesModalVisible] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState('tickets');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchSupportData();
  }, []);

  const fetchSupportData = async () => {
    try {
      setLoading(true);
      
      // Fetch user tickets
      const ticketsResponse = await apiGet<Ticket[]>(API_ENDPOINTS.SUPPORT_TICKETS);
      setTickets(ticketsResponse || []);

      // Mock FAQs - در پیاده‌سازی واقعی از API دریافت می‌شود
      setFaqs([
        {
          id: '1',
          question: 'چگونه سفارش دهم؟',
          answer: 'شما می‌توانید از منوی غذا، غذای موردنظرتان را انتخاب کرده و به سبد خرید اضافه کنید. سپس روی دکمه تکمیل سفارش کلیک کنید.',
          category: 'سفارش',
          helpful: 15
        },
        {
          id: '2',
          question: 'روش‌های پرداخت چیست؟',
          answer: 'ما از پرداخت نقدی و کارتی پشتیبانی می‌کنیم. همچنین امکان پرداخت آنلاین نیز در دست توسعه است.',
          category: 'پرداخت',
          helpful: 12
        },
        {
          id: '3',
          question: 'زمان تحویل سفارش چقدر است؟',
          answer: 'معمولاً سفارشات در عرض 15-30 دقیقه آماده می‌شوند. برای سفارشات پیچیده ممکن است زمان بیشتری نیاز باشد.',
          category: 'تحویل',
          helpful: 20
        },
        {
          id: '4',
          question: 'چگونه می‌توانم سفارش خود را لغو کنم؟',
          answer: 'برای لغو سفارش، می‌توانید تا قبل از شروع آماده‌سازی از بخش سفارش‌های من اقدام کنید.',
          category: 'سفارش',
          helpful: 18
        }
      ]);
    } catch (error) {
      console.error('Error fetching support data:', error);
      // Mock data for demo when API is not available
      setTickets([
        {
          id: '1',
          subject: 'مشکل در پرداخت سفارش',
          status: 'open',
          priority: 'high',
          createdAt: new Date().toISOString(),
          messagesCount: 3
        },
        {
          id: '2',
          subject: 'سوال در مورد منو',
          status: 'resolved',
          priority: 'medium',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          messagesCount: 5
        }
      ]);
      
      setFaqs([
        {
          id: '1',
          question: 'چگونه می‌توانم سفارش خود را لغو کنم؟',
          answer: 'برای لغو سفارش، می‌توانید تا قبل از شروع آماده‌سازی از بخش سفارش‌های من اقدام کنید.',
          category: 'سفارش',
          helpful: 15
        },
        {
          id: '2',
          question: 'زمان تحویل سفارش چقدر است؟',
          answer: 'زمان تحویل بسته به منطقه شما بین ۳۰ تا ۶۰ دقیقه متغیر است.',
          category: 'ارسال',
          helpful: 23
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const createTicket = async (values: any) => {
    try {
      setLoading(true);
      const newTicket = {
        subject: values.subject,
        description: values.description,
        priority: values.priority || 'medium'
      };
      
      await apiPost(API_ENDPOINTS.SUPPORT_TICKETS, newTicket);
      message.success('تیکت با موفقیت ایجاد شد');
      setIsCreateModalVisible(false);
      form.resetFields();
      await fetchSupportData();
    } catch (error) {
      message.error('خطا در ایجاد تیکت');
    } finally {
      setLoading(false);
    }
  };

  const fetchTicketMessages = async (ticketId: string) => {
    try {
      const response = await apiGet<TicketMessage[]>(`${API_ENDPOINTS.SUPPORT_TICKETS}/${ticketId}/messages`);
      setTicketMessages(response || []);
    } catch (error) {
      console.error('Error fetching ticket messages:', error);
      // Mock messages for demo
      setTicketMessages([
        {
          id: '1',
          content: 'سلام، مشکل در پرداخت سفارش ۱۲۳۴۵ دارم',
          isFromCustomer: true,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          content: 'سلام، بررسی می‌کنیم و به زودی پاسخ می‌دهیم',
          isFromCustomer: false,
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          content: 'ممنون از پاسخ سریع شما',
          isFromCustomer: true,
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        }
      ]);
    }
  };

  const sendMessage = async () => {
    if (!selectedTicket || !newMessage.trim()) return;
    
    try {
      const messageData = {
        content: newMessage
      };
      
      await apiPost(`${API_ENDPOINTS.SUPPORT_TICKETS}/${selectedTicket.id}/messages`, messageData);
      setNewMessage('');
      await fetchTicketMessages(selectedTicket.id);
      message.success('پیام ارسال شد');
    } catch (error) {
      message.error('خطا در ارسال پیام');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'blue';
      case 'pending': return 'orange';
      case 'resolved': return 'green';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'open': return 'باز';
      case 'pending': return 'در انتظار پاسخ';
      case 'resolved': return 'حل شده';
      case 'closed': return 'بسته شده';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'فوری';
      case 'medium': return 'متوسط';
      case 'low': return 'کم';
      default: return priority;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <Title level={2}>
          <CustomerServiceOutlined className="mr-2" />
          پشتیبانی و راهنمایی
        </Title>
        <Text type="secondary">تیکت‌های خود را مدیریت کنید و سوالات متداول را مطالعه کنید</Text>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} size="large">
        <Tabs.TabPane tab="تیکت‌های من" key="tickets">
          <div className="mb-6">
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setIsCreateModalVisible(true)}
              size="large"
            >
              تیکت جدید
            </Button>
          </div>

          {tickets.length === 0 ? (
            <Empty 
              description="تیکتی موجود نیست"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <List
              dataSource={tickets}
              renderItem={(ticket) => (
                <List.Item
                  actions={[
                    <Button 
                      key="view" 
                      type="primary"
                      ghost
                      icon={<MessageOutlined />}
                      onClick={() => {
                        setSelectedTicket(ticket);
                        setIsMessagesModalVisible(true);
                        fetchTicketMessages(ticket.id);
                      }}
                    >
                      مشاهده پیام‌ها ({ticket.messagesCount})
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        style={{ backgroundColor: getStatusColor(ticket.status) }}
                        icon={<CustomerServiceOutlined />}
                        size="large"
                      />
                    }
                    title={
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-lg">{ticket.subject}</span>
                        <Tag color={getStatusColor(ticket.status)}>
                          {getStatusText(ticket.status)}
                        </Tag>
                        <Tag color={getPriorityColor(ticket.priority)}>
                          {getPriorityText(ticket.priority)}
                        </Tag>
                      </div>
                    }
                    description={
                      <Space direction="vertical" size="small">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>
                            <ClockCircleOutlined className="mr-1" />
                            ایجاد شده: {formatDate(ticket.createdAt)}
                          </span>
                          {ticket.lastReply && (
                            <span>آخرین پاسخ: {formatDate(ticket.lastReply)}</span>
                          )}
                        </div>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </Tabs.TabPane>

        <Tabs.TabPane tab="سوالات متداول" key="faq">
          <Row gutter={[16, 16]}>
            {faqs.map((faq) => (
              <Col key={faq.id} xs={24} lg={12}>
                <Card 
                  hoverable
                  title={
                    <div className="flex items-start gap-2">
                      <QuestionCircleOutlined className="mt-1 text-blue-500" />
                      <span>{faq.question}</span>
                    </div>
                  }
                  extra={
                    <Tag color="blue">{faq.category}</Tag>
                  }
                >
                  <Paragraph>{faq.answer}</Paragraph>
                  <div className="flex items-center justify-between text-sm text-gray-500 mt-4">
                    <span>
                      <CheckCircleOutlined className="mr-1 text-green-500" />
                      {faq.helpful} نفر مفید دانسته‌اند
                    </span>
                    <Button type="link" size="small">
                      مفید بود
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </Tabs.TabPane>
      </Tabs>

      {/* Create Ticket Modal */}
      <Modal
        title={
          <div className="flex items-center">
            <PlusOutlined className="mr-2" />
            ایجاد تیکت جدید
          </div>
        }
        open={isCreateModalVisible}
        onCancel={() => setIsCreateModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={createTicket}
        >
          <Form.Item
            name="subject"
            label="موضوع"
            rules={[{ required: true, message: 'موضوع را وارد کنید' }]}
          >
            <Input placeholder="خلاصه مشکل خود را بنویسید" size="large" />
          </Form.Item>

          <Form.Item
            name="description"
            label="توضیحات"
            rules={[{ required: true, message: 'توضیحات را وارد کنید' }]}
          >
            <TextArea 
              placeholder="توضیح کاملی از مشکل خود ارائه دهید"
              rows={6}
              showCount
              maxLength={1000}
            />
          </Form.Item>

          <Form.Item
            name="priority"
            label="اولویت"
            initialValue="medium"
          >
            <Input.Group compact>
              <Button value="low">کم</Button>
              <Button value="medium">متوسط</Button>
              <Button value="high">فوری</Button>
            </Input.Group>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} size="large">
                ایجاد تیکت
              </Button>
              <Button onClick={() => setIsCreateModalVisible(false)} size="large">
                انصراف
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Messages Modal */}
      <Modal
        title={
          <div className="flex items-center">
            <MessageOutlined className="mr-2" />
            پیام‌های تیکت: {selectedTicket?.subject}
          </div>
        }
        open={isMessagesModalVisible}
        onCancel={() => setIsMessagesModalVisible(false)}
        footer={null}
        width={800}
      >
        <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '16px', padding: '8px' }}>
          {ticketMessages.map((message) => (
            <div 
              key={message.id} 
              className={`mb-4 flex ${message.isFromCustomer ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                  message.isFromCustomer 
                    ? 'bg-blue-500 text-white rounded-br-sm' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
                <div className={`text-xs mt-2 ${message.isFromCustomer ? 'text-blue-100' : 'text-gray-500'}`}>
                  {formatDate(message.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>

        <Divider />

        <div className="flex gap-2">
          <Input.TextArea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="پیام خود را بنویسید..."
            rows={3}
            onPressEnter={(e) => {
              if (e.ctrlKey) {
                sendMessage();
              }
            }}
          />
          <Button 
            type="primary" 
            icon={<SendOutlined />}
            onClick={sendMessage}
            disabled={!newMessage.trim()}
          >
            ارسال
          </Button>
        </div>
        <Text type="secondary" className="text-xs mt-2 block">
          برای ارسال سریع از Ctrl + Enter استفاده کنید
        </Text>
      </Modal>
    </main>
  );
}
