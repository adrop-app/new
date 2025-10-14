import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  InputNumber, 
  Switch, 
  Button,
  Divider,
  Upload,
  ColorPicker,
  Select,
  message,
  Tabs,
  Space
} from 'antd';
import { 
  SaveOutlined,
  UploadOutlined,
  SettingOutlined,
  NotificationOutlined,
  BgColorsOutlined,
  ApiOutlined 
} from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;
// TabPane deprecated - we'll use items API

interface LoyaltySettings {
  id: string;
  isEnabled: boolean;
  welcomeMessage?: string;
  termsAndConditions?: string;
  privacyPolicy?: string;
  pointsExpireDays: number;
  minPointsToRedeem: number;
  allowPartialRedemption: boolean;
  autoTierUpgrade: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  brandColors: string;
  logoUrl?: string;
  customCss?: string;
  apiEnabled: boolean;
  apiKey?: string;
  webhookUrl?: string;
  backupFrequency: string;
}

const LoyaltySettings: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<LoyaltySettings | null>(null);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/settings');
      const result = await response.json();
      
      if (result.success) {
        setSettings(result.data);
        form.setFieldsValue({
          ...result.data,
          brandColors: result.data.brandColors ? JSON.parse(result.data.brandColors) : {}
        });
      } else {
        message.error('خطا در دریافت تنظیمات');
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      message.error('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const response = await fetch('/api/loyalty/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          brandColors: JSON.stringify(values.brandColors || {})
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        message.success('تنظیمات با موفقیت ذخیره شد');
        setSettings(result.data);
      } else {
        message.error(result.error || 'خطا در ذخیره تنظیمات');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      message.error('خطا در ذخیره اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  const generateApiKey = () => {
    const newApiKey = 'lty_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    form.setFieldValue('apiKey', newApiKey);
    message.success('کلید API جدید تولید شد');
  };

  const backupFrequencyOptions = [
    { value: 'HOURLY', label: 'هر ساعت' },
    { value: 'DAILY', label: 'روزانه' },
    { value: 'WEEKLY', label: 'هفتگی' },
    { value: 'MONTHLY', label: 'ماهانه' }
  ];

  return (
    <div>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">تنظیمات باشگاه مشتریان</h2>
            <p className="text-gray-600">
              پیکربندی کلی سیستم وفاداری و باشگاه مشتریان
            </p>
          </div>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={loading}
            onClick={() => form.submit()}
          >
            ذخیره تنظیمات
          </Button>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'general',
                label: (
                  <span>
                    <SettingOutlined />
                    تنظیمات عمومی
                  </span>
                ),
                children: (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Form.Item
                          name="isEnabled"
                          label="وضعیت باشگاه مشتریان"
                          valuePropName="checked"
                        >
                          <Switch 
                            checkedChildren="فعال" 
                            unCheckedChildren="غیرفعال"
                            size="default"
                          />
                        </Form.Item>

                        <Form.Item
                          name="pointsExpireDays"
                          label="مدت اعتبار امتیازات (روز)"
                          rules={[{ required: true, message: 'مدت اعتبار الزامی است' }]}
                        >
                          <InputNumber
                            min={1}
                            max={3650}
                            placeholder="365"
                            style={{ width: '100%' }}
                            addonAfter="روز"
                          />
                        </Form.Item>

                        <Form.Item
                          name="minPointsToRedeem"
                          label="حداقل امتیاز برای استفاده"
                          rules={[{ required: true, message: 'حداقل امتیاز الزامی است' }]}
                        >
                          <InputNumber
                            min={1}
                            placeholder="100"
                            style={{ width: '100%' }}
                            addonAfter="امتیاز"
                          />
                        </Form.Item>
                      </div>

                      <div>
                        <Form.Item
                          name="allowPartialRedemption"
                          label="استفاده جزئی از امتیازات"
                          valuePropName="checked"
                        >
                          <Switch 
                            checkedChildren="مجاز" 
                            unCheckedChildren="غیرمجاز"
                          />
                        </Form.Item>

                        <Form.Item
                          name="autoTierUpgrade"
                          label="ارتقا خودکار سطح"
                          valuePropName="checked"
                        >
                          <Switch 
                            checkedChildren="خودکار" 
                            unCheckedChildren="دستی"
                          />
                        </Form.Item>

                        <Form.Item
                          name="backupFrequency"
                          label="دوره پشتیبان‌گیری"
                        >
                          <Select placeholder="انتخاب کنید">
                            {backupFrequencyOptions.map(option => (
                              <Option key={option.value} value={option.value}>
                                {option.label}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </div>
                    </div>

                    <Divider />

                    <Form.Item
                      name="welcomeMessage"
                      label="پیام خوش‌آمدگویی"
                    >
                      <TextArea 
                        rows={3} 
                        placeholder="پیام خوش‌آمدگویی برای اعضای جدید..."
                        maxLength={500}
                        showCount
                      />
                    </Form.Item>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Form.Item
                        name="termsAndConditions"
                        label="قوانین و مقررات"
                      >
                        <TextArea 
                          rows={4} 
                          placeholder="قوانین و مقررات باشگاه مشتریان..."
                        />
                      </Form.Item>

                      <Form.Item
                        name="privacyPolicy"
                        label="سیاست حریم خصوصی"
                      >
                        <TextArea 
                          rows={4} 
                          placeholder="سیاست حریم خصوصی..."
                        />
                      </Form.Item>
                    </div>
                  </div>
                )
              },
              {
                key: 'notifications',
                label: (
                  <span>
                    <NotificationOutlined />
                    اطلاع‌رسانی
                  </span>
                ),
                children: (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card size="small" title="ایمیل">
                      <Form.Item
                        name="emailNotifications"
                        valuePropName="checked"
                        className="mb-2"
                      >
                        <Switch 
                          checkedChildren="فعال" 
                          unCheckedChildren="غیرفعال"
                        />
                      </Form.Item>
                      <p className="text-xs text-gray-500">
                        ارسال اطلاع‌رسانی از طریق ایمیل
                      </p>
                    </Card>

                    <Card size="small" title="پیامک">
                      <Form.Item
                        name="smsNotifications"
                        valuePropName="checked"
                        className="mb-2"
                      >
                        <Switch 
                          checkedChildren="فعال" 
                          unCheckedChildren="غیرفعال"
                        />
                      </Form.Item>
                      <p className="text-xs text-gray-500">
                        ارسال اطلاع‌رسانی از طریق پیامک
                      </p>
                    </Card>

                    <Card size="small" title="پوش نوتیفیکیشن">
                      <Form.Item
                        name="pushNotifications"
                        valuePropName="checked"
                        className="mb-2"
                      >
                        <Switch 
                          checkedChildren="فعال" 
                          unCheckedChildren="غیرفعال"
                        />
                      </Form.Item>
                      <p className="text-xs text-gray-500">
                        ارسال اعلان در اپلیکیشن موبایل
                      </p>
                    </Card>
                  </div>
                )
              },
              {
                key: 'branding',
                label: (
                  <span>
                    <BgColorsOutlined />
                    ظاهر و برندینگ
                  </span>
                ),
                children: (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Form.Item
                        name={['brandColors', 'primary']}
                        label="رنگ اصلی"
                      >
                        <ColorPicker
                          showText
                          format="hex"
                        />
                      </Form.Item>

                      <Form.Item
                        name={['brandColors', 'secondary']}
                        label="رنگ فرعی"
                      >
                        <ColorPicker
                          showText
                          format="hex"
                        />
                      </Form.Item>

                      <Form.Item
                        name="logoUrl"
                        label="لوگوی باشگاه"
                      >
                        <Upload
                          name="logo"
                          listType="picture-card"
                          showUploadList={false}
                          beforeUpload={() => false}
                        >
                          <div>
                            <UploadOutlined />
                            <div style={{ marginTop: 8 }}>آپلود لوگو</div>
                          </div>
                        </Upload>
                      </Form.Item>
                    </div>

                    <div>
                      <Form.Item
                        name="customCss"
                        label="CSS سفارشی"
                      >
                        <TextArea 
                          rows={8} 
                          placeholder="کدهای CSS سفارشی..."
                          style={{ fontFamily: 'monospace' }}
                        />
                      </Form.Item>
                    </div>
                  </div>
                )
              },
              {
                key: 'api',
                label: (
                  <span>
                    <ApiOutlined />
                    API و وب‌هوک
                  </span>
                ),
                children: (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Form.Item
                        name="apiEnabled"
                        label="فعال‌سازی API"
                        valuePropName="checked"
                      >
                        <Switch 
                          checkedChildren="فعال" 
                          unCheckedChildren="غیرفعال"
                        />
                      </Form.Item>

                      <Form.Item
                        name="apiKey"
                        label="کلید API"
                      >
                        <Input.Group compact>
                          <Input
                            style={{ width: 'calc(100% - 120px)' }}
                            placeholder="کلید API"
                            readOnly
                          />
                          <Button 
                            type="primary"
                            onClick={generateApiKey}
                            style={{ width: '120px' }}
                          >
                            تولید جدید
                          </Button>
                        </Input.Group>
                      </Form.Item>

                      <Form.Item
                        name="webhookUrl"
                        label="آدرس وب‌هوک"
                      >
                        <Input
                          placeholder="https://example.com/webhook"
                          type="url"
                        />
                      </Form.Item>
                    </div>

                    <div>
                      <Card size="small" title="راهنمای API" className="h-full">
                        <div className="space-y-2 text-sm">
                          <div>
                            <strong>Base URL:</strong> /api/loyalty/
                          </div>
                          <div>
                            <strong>Authentication:</strong> Bearer Token
                          </div>
                          <div>
                            <strong>Endpoints:</strong>
                            <ul className="list-disc list-inside mt-1 text-xs">
                              <li>GET /members - لیست اعضا</li>
                              <li>POST /points - افزودن امتیاز</li>
                              <li>GET /rewards - لیست جوایز</li>
                              <li>POST /redeem - مصرف جایزه</li>
                            </ul>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                )
              }
            ]}
          />
        </Form>
      </Card>
    </div>
  );
};

export default LoyaltySettings;
