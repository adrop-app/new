"use client";

import { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Progress, 
  Select, 
  InputNumber, 
  Switch, 
  Table, 
  Space, 
  Typography, 
  Tag, 
  Modal, 
  Alert,
  Tooltip,
  Row,
  Col,
  Divider,
  App
} from 'antd';
import { 
  CloudUploadOutlined,
  DownloadOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SettingOutlined,
  FolderOpenOutlined,
  LockOutlined,
  FileZipOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

interface BackupItem {
  id: string;
  name: string;
  date: string;
  time: string;
  size: string;
  type: 'manual' | 'auto';
  location: 'local' | 'cloud' | 'server';
  encrypted: boolean;
  compressed: boolean;
}

export default function BackupPage() {
  const { message, modal } = App.useApp();
  const [manualLoading, setManualLoading] = useState(false);
  const [manualProgress, setManualProgress] = useState(0);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Auto backup settings
  const [location, setLocation] = useState<'local' | 'cloud' | 'server'>('server');
  const [timeUnit, setTimeUnit] = useState<'minute' | 'hour' | 'day' | 'week' | 'month'>('hour');
  const [timeValue, setTimeValue] = useState(6);
  const [encryption, setEncryption] = useState(true);
  const [compression, setCompression] = useState(true);

  useEffect(() => {
    loadBackups();
    loadAutoSettings();
  }, []);

  const loadAutoSettings = async () => {
    try {
      const res = await fetch('/api/backup-pro?action=auto');
      if (res.ok) {
        const data = await res.json();
        if (data.settings) {
          setAutoEnabled(data.settings.enabled || false);
          setLocation(data.settings.location || 'server');
          setTimeUnit(data.settings.timeUnit || 'hour');
          setTimeValue(data.settings.timeValue || 6);
          setEncryption(data.settings.encryption !== undefined ? data.settings.encryption : true);
          setCompression(data.settings.compression !== undefined ? data.settings.compression : true);
        }
      }
    } catch (error) {
      console.error('Error loading auto settings:', error);
    }
  };

  const loadBackups = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/backup-pro?action=list');
      if (res.ok) {
        const data = await res.json();
        setBackups(data.backups || []);
      }
    } catch (error) {
      console.error('Error loading backups:', error);
    }
    setLoading(false);
  };

  const createManualBackup = async () => {
    setManualLoading(true);
    setManualProgress(0);
    
    try {
      // Progress simulation
      const progressInterval = setInterval(() => {
        setManualProgress(prev => prev >= 90 ? prev : prev + 10);
      }, 300);

      const res = await fetch('/api/backup-pro?action=create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'manual',
          location,
          encryption,
          compression
        })
      });

      clearInterval(progressInterval);
      setManualProgress(100);

      if (res.ok) {
        const result = await res.json();
        message.success('بک‌اپ با موفقیت ایجاد شد');
        loadBackups(); // Reload list
      } else {
        throw new Error('Backup failed');
      }
    } catch (error) {
      message.error('خطا در ایجاد بک‌اپ');
    }
    
    setTimeout(() => {
      setManualLoading(false);
      setManualProgress(0);
    }, 1000);
  };

  const toggleAutoBackup = async () => {
    try {
      const res = await fetch('/api/backup-pro?action=auto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: !autoEnabled,
          location,
          timeUnit,
          timeValue,
          encryption,
          compression
        })
      });

      if (res.ok) {
        setAutoEnabled(!autoEnabled);
        message.success(autoEnabled ? 'بک‌اپ خودکار غیرفعال شد' : 'بک‌اپ خودکار فعال شد');
      }
    } catch (error) {
      message.error('خطا در تنظیم بک‌اپ خودکار');
    }
  };

  const downloadBackup = async (backup: BackupItem) => {
    try {
      const res = await fetch(`/api/backup-pro?action=download&id=${backup.id}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${backup.name}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        message.success('دانلود آغاز شد');
      }
    } catch (error) {
      message.error('خطا در دانلود');
    }
  };

  const deleteBackup = (backup: BackupItem) => {
    modal.confirm({
      title: 'حذف بک‌اپ',
      content: `آیا مطمئن هستید که می‌خواهید "${backup.name}" را حذف کنید؟`,
      okText: 'حذف',
      okType: 'danger',
      cancelText: 'انصراف',
      async onOk() {
        try {
          const res = await fetch(`/api/backup-pro?action=delete&id=${backup.id}`, {
            method: 'DELETE'
          });
          if (res.ok) {
            message.success('بک‌اپ حذف شد');
            loadBackups();
          }
        } catch (error) {
          message.error('خطا در حذف');
        }
      }
    });
  };

  const restoreBackup = (backup: BackupItem) => {
    modal.confirm({
      title: 'ریکاوری سیستم',
      content: (
        <div>
          <Alert
            message="هشدار مهم"
            description="این عملیات تمام داده‌های فعلی را با بک‌اپ انتخابی جایگزین می‌کند. این عملیات غیرقابل بازگشت است."
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Text>آیا مطمئن هستید که می‌خواهید سیستم را به "{backup.name}" بازگردانید؟</Text>
        </div>
      ),
      okText: 'ریکاوری',
      okType: 'danger',
      cancelText: 'انصراف',
      async onOk() {
        try {
          const res = await fetch('/api/backup-pro?action=restore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: backup.id })
          });
          if (res.ok) {
            message.success('ریکاوری با موفقیت انجام شد');
            setTimeout(() => window.location.reload(), 2000);
          }
        } catch (error) {
          message.error('خطا در ریکاوری');
        }
      }
    });
  };

  const selectLocalFolder = async () => {
    try {
      // @ts-ignore - File System Access API
      const dirHandle = await window.showDirectoryPicker();
      message.success('پوشه محلی انتخاب شد');
      // Save handle for later use
    } catch (error) {
      if (error.name !== 'AbortError') {
        message.error('خطا در انتخاب پوشه');
      }
    }
  };

  const getTimeUnitText = (unit: string) => {
    const units = {
      minute: 'دقیقه',
      hour: 'ساعت', 
      day: 'روز',
      week: 'هفته',
      month: 'ماه'
    };
    return units[unit] || unit;
  };

  const columns = [
    {
      title: 'نام بک‌اپ',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: BackupItem) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          <Space size={4}>
            <Tag color={record.type === 'manual' ? 'blue' : 'green'}>
              {record.type === 'manual' ? 'دستی' : 'خودکار'}
            </Tag>
            <Tag color={record.location === 'local' ? 'purple' : record.location === 'cloud' ? 'cyan' : 'orange'}>
              {record.location === 'local' ? 'محلی' : record.location === 'cloud' ? 'ابری' : 'سرور'}
            </Tag>
            {record.encrypted && <Tag color="red"><LockOutlined /> رمزگذاری</Tag>}
            {record.compressed && <Tag color="volcano"><FileZipOutlined /> فشرده</Tag>}
          </Space>
        </Space>
      ),
    },
    {
      title: 'تاریخ و ساعت',
      key: 'datetime',
      render: (_, record: BackupItem) => (
        <Space direction="vertical" size={0}>
          <Text>{record.date}</Text>
          <Text type="secondary">{record.time}</Text>
        </Space>
      ),
    },
    {
      title: 'حجم',
      dataIndex: 'size',
      key: 'size',
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_, record: BackupItem) => (
        <Space>
          <Tooltip title="دانلود">
            <Button
              type="text"
              icon={<DownloadOutlined />}
              onClick={() => downloadBackup(record)}
            />
          </Tooltip>
          <Tooltip title="ریکاوری">
            <Button
              type="text"
              icon={<ThunderboltOutlined />}
              onClick={() => restoreBackup(record)}
            />
          </Tooltip>
          <Tooltip title="حذف">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => deleteBackup(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>🛡️ مدیریت بک‌اپ و ریکاوری</Title>
      
      {/* Manual Backup Section */}
      <Card 
        title={<><CloudUploadOutlined /> بک‌اپ دستی</>}
        style={{ marginBottom: 24 }}
      >
        <Row gutter={16} align="middle">
          <Col span={12}>
            <Text type="secondary">
              ایجاد بک‌اپ فوری از تمام داده‌های سیستم
            </Text>
            {manualLoading && (
              <div style={{ marginTop: 16 }}>
                <Progress percent={manualProgress} status="active" />
                <Text style={{ marginTop: 8, display: 'block' }}>
                  در حال ایجاد بک‌اپ...
                </Text>
              </div>
            )}
          </Col>
          <Col span={12} style={{ textAlign: 'right' }}>
            <Button
              type="primary"
              size="large"
              icon={<CloudUploadOutlined />}
              loading={manualLoading}
              onClick={createManualBackup}
            >
              گرفتن بک‌اپ فوری
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Auto Backup Section */}
      <Card 
        title={<><SettingOutlined /> بک‌اپ خودکار</>}
        style={{ marginBottom: 24 }}
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Row gutter={16} align="middle">
              <Col span={4}>
                <Text strong>محل ذخیره:</Text>
              </Col>
              <Col span={6}>
                <Select 
                  value={location} 
                  onChange={setLocation}
                  style={{ width: '100%' }}
                >
                  <Option value="server">🖥️ سرور</Option>
                  <Option value="local">💾 محلی</Option>
                  <Option value="cloud">☁️ ابری</Option>
                </Select>
              </Col>
              {location === 'local' && (
                <Col span={4}>
                  <Button 
                    icon={<FolderOpenOutlined />}
                    onClick={selectLocalFolder}
                  >
                    انتخاب پوشه
                  </Button>
                </Col>
              )}
            </Row>
          </Col>
          
          <Col span={24}>
            <Row gutter={16} align="middle">
              <Col span={4}>
                <Text strong>زمان‌بندی:</Text>
              </Col>
              <Col span={3}>
                <Text>هر</Text>
              </Col>
              <Col span={3}>
                <InputNumber
                  min={1}
                  max={999}
                  value={timeValue}
                  onChange={(val) => setTimeValue(val || 1)}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={6}>
                <Select 
                  value={timeUnit} 
                  onChange={setTimeUnit}
                  style={{ width: '100%' }}
                >
                  <Option value="minute">دقیقه</Option>
                  <Option value="hour">ساعت</Option>
                  <Option value="day">روز</Option>
                  <Option value="week">هفته</Option>
                  <Option value="month">ماه</Option>
                </Select>
              </Col>
              <Col span={8}>
                <Text type="secondary">
                  (هر {timeValue} {getTimeUnitText(timeUnit)})
                </Text>
              </Col>
            </Row>
          </Col>

          <Col span={24}>
            <Row gutter={16} align="middle">
              <Col span={4}>
                <Text strong>امنیت:</Text>
              </Col>
              <Col span={6}>
                <Space>
                  <LockOutlined />
                  <Text>رمزگذاری:</Text>
                  <Switch checked={encryption} onChange={setEncryption} />
                </Space>
              </Col>
              <Col span={6}>
                <Space>
                  <FileZipOutlined />
                  <Text>فشرده‌سازی:</Text>
                  <Switch checked={compression} onChange={setCompression} />
                </Space>
              </Col>
            </Row>
          </Col>

          <Col span={24}>
            <Divider />
            <Row justify="space-between" align="middle">
              <Col>
                <Tag color={autoEnabled ? 'green' : 'red'}>
                  {autoEnabled ? '✅ فعال' : '❌ غیرفعال'}
                </Tag>
                {autoEnabled && (
                  <Text type="secondary">
                    بک‌اپ خودکار هر {timeValue} {getTimeUnitText(timeUnit)} انجام می‌شود
                  </Text>
                )}
              </Col>
              <Col>
                <Button
                  type={autoEnabled ? 'default' : 'primary'}
                  onClick={toggleAutoBackup}
                >
                  {autoEnabled ? 'غیرفعال کردن' : 'فعال کردن'} بک‌اپ خودکار
                </Button>
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      {/* Backups List */}
      <Card 
        title={<>📋 لیست بک‌اپ‌ها</>}
        extra={
          <Space>
            <Button 
              icon={<ReloadOutlined />}
              onClick={loadBackups}
              loading={loading}
            >
              بروزرسانی
            </Button>
            <Text type="secondary">{backups.length} مورد</Text>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={backups}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} از ${total} مورد`,
          }}
          locale={{
            emptyText: (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <CloudUploadOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />
                <br />
                <Text type="secondary">هنوز هیچ بک‌اپی ایجاد نشده است</Text>
              </div>
            )
          }}
        />
      </Card>
    </div>
  );
}
