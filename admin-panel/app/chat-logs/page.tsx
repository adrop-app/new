"use client"

import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Table, 
  Input, 
  Button, 
  Space, 
  Typography, 
  Tag, 
  Modal, 
  Tooltip,
  Avatar,
  message,
  Pagination
} from 'antd'
import { 
  MessageOutlined, 
  UserOutlined, 
  SearchOutlined, 
  ReloadOutlined,
  EyeOutlined,
  RobotOutlined
} from '@ant-design/icons'

const { Title, Text, Paragraph } = Typography
const { Search } = Input

interface ChatLog {
  id: string
  customer_id?: string
  customer_name?: string
  customer_phone?: string
  message: string
  response: string
  timestamp: string
  channel: string
}

export default function ChatLogsPage() {
  const [logs, setLogs] = useState<ChatLog[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [selectedLog, setSelectedLog] = useState<ChatLog | null>(null)
  const [modalVisible, setModalVisible] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0
  })

  const fetchLogs = async (page = 1, search = '') => {
    setLoading(true)
    try {
      const offset = (page - 1) * pagination.pageSize
      const params = new URLSearchParams({
        limit: pagination.pageSize.toString(),
        offset: offset.toString(),
        ...(search && { search })
      })

      const response = await fetch(`/api/chat-logs?${params}`)
      const data = await response.json()

      if (data.success) {
        setLogs(data.data.logs)
        setPagination(prev => ({
          ...prev,
          current: page,
          total: data.data.pagination.total
        }))
      } else {
        message.error('خطا در بارگیری مکالمات')
      }
    } catch (error) {
      console.error('Fetch logs error:', error)
      message.error('خطا در ارتباط با سرور')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const handleSearch = (value: string) => {
    setSearchText(value)
    fetchLogs(1, value)
  }

  const handlePageChange = (page: number) => {
    fetchLogs(page, searchText)
  }

  const showLogDetail = (log: ChatLog) => {
    setSelectedLog(log)
    setModalVisible(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const columns = [
    {
      title: 'مشتری',
      key: 'customer',
      width: 200,
      render: (_, record: ChatLog) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <div>
            <div>{record.customer_name || 'مهمان'}</div>
            {record.customer_phone && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.customer_phone}
              </Text>
            )}
          </div>
        </Space>
      )
    },
    {
      title: 'پیام',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <Text>{text}</Text>
        </Tooltip>
      )
    },
    {
      title: 'پاسخ',
      dataIndex: 'response',
      key: 'response',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <Space>
            <Avatar size="small" icon={<RobotOutlined />} style={{ backgroundColor: '#1677ff' }} />
            <Text>{text}</Text>
          </Space>
        </Tooltip>
      )
    },
    {
      title: 'کانال',
      dataIndex: 'channel',
      key: 'channel',
      width: 120,
      render: (channel: string) => (
        <Tag color="blue">{channel === 'customer-app' ? 'اپ مشتری' : channel}</Tag>
      )
    },
    {
      title: 'زمان',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 150,
      render: (timestamp: string) => (
        <Text type="secondary">{formatDate(timestamp)}</Text>
      )
    },
    {
      title: 'عملیات',
      key: 'actions',
      width: 80,
      render: (_, record: ChatLog) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => showLogDetail(record)}
          size="small"
        >
          مشاهده
        </Button>
      )
    }
  ]

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '24px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MessageOutlined style={{ fontSize: '24px', color: '#1677ff' }} />
            <Title level={3} style={{ margin: 0 }}>
              مدیریت مکالمات چت
            </Title>
          </div>
          
          <Space>
            <Search
              placeholder="جستجو در مکالمات..."
              allowClear
              onSearch={handleSearch}
              style={{ width: 300 }}
              enterButton={<SearchOutlined />}
            />
            <Button
              icon={<ReloadOutlined />}
              onClick={() => fetchLogs(pagination.current, searchText)}
              loading={loading}
            >
              تازه‌سازی
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: 800 }}
          locale={{
            emptyText: 'هیچ مکالمه‌ای یافت نشد'
          }}
        />

        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginTop: '16px'
        }}>
          <Text type="secondary">
            مجموع {pagination.total} مکالمه
          </Text>
          
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={handlePageChange}
            showSizeChanger={false}
            showQuickJumper
            showTotal={(total, range) => 
              `${range[0]}-${range[1]} از ${total} مورد`
            }
          />
        </div>
      </Card>

      {/* Detail Modal */}
      <Modal
        title="جزئیات مکالمه"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        {selectedLog && (
          <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {/* Customer Info */}
              <Card size="small" title="اطلاعات مشتری">
                <Space direction="vertical">
                  <Text><strong>نام:</strong> {selectedLog.customer_name || 'مهمان'}</Text>
                  {selectedLog.customer_phone && (
                    <Text><strong>تلفن:</strong> {selectedLog.customer_phone}</Text>
                  )}
                  <Text><strong>کانال:</strong> {selectedLog.channel}</Text>
                  <Text><strong>زمان:</strong> {formatDate(selectedLog.timestamp)}</Text>
                </Space>
              </Card>

              {/* Conversation */}
              <Card size="small" title="مکالمه">
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                  {/* User Message */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      maxWidth: '80%',
                      backgroundColor: '#e6f7ff',
                      padding: '12px',
                      borderRadius: '12px',
                      textAlign: 'right'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <Avatar size="small" icon={<UserOutlined />} />
                        <Text strong>مشتری</Text>
                      </div>
                      <Paragraph style={{ margin: 0 }}>
                        {selectedLog.message}
                      </Paragraph>
                    </div>
                  </div>

                  {/* AI Response */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-start'
                  }}>
                    <div style={{
                      maxWidth: '80%',
                      backgroundColor: '#f6f6f6',
                      padding: '12px',
                      borderRadius: '12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <Avatar size="small" icon={<RobotOutlined />} style={{ backgroundColor: '#1677ff' }} />
                        <Text strong>دستیار هوشمند</Text>
                      </div>
                      <Paragraph style={{ margin: 0 }}>
                        {selectedLog.response}
                      </Paragraph>
                    </div>
                  </div>
                </Space>
              </Card>
            </Space>
          </div>
        )}
      </Modal>
    </div>
  )
}