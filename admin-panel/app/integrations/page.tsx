'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Tabs,
  Card,
  Row,
  Col,
  Button,
  Tag,
  Switch,
  Form,
  Input,
  Select,
  Divider,
  Space,
  Typography,
  message,
  Tooltip,
  Empty,
} from 'antd';
import {
  ApiOutlined,
  CreditCardOutlined,
  MessageOutlined,
  SafetyOutlined,
  LinkOutlined,
  FileSearchOutlined,
  ThunderboltOutlined,
  CopyOutlined,
  SaveOutlined,
  ExperimentOutlined,
  SettingOutlined,
} from '@ant-design/icons';

type PaymentProvider =
  | 'zarinpal'
  | 'zibal'
  | 'nextpay'
  | 'idpay'
  | 'payir'
  | 'saman'
  | 'mellat'
  | 'parsian'
  | 'sadad'
  | 'sepehr';

type SmsProvider = 'smsir' | 'kavenegar' | 'ghasedak' | 'faraz' | 'melipayamak';

const { Title, Text } = Typography;

export default function IntegrationsPage() {
  return (
    <div style={{ padding: 24 }} dir="rtl">
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Space size={12} align="center">
          <ApiOutlined />
          <Title level={3} style={{ margin: 0 }}>
            مرکز یکپارچه‌سازی
          </Title>
        </Space>
        <Text type="secondary">طراحی اولیه رابط کاربری — بدون اتصال به سرور (مرحله منو و ظاهر)</Text>
      </Row>

      <Tabs
        defaultActiveKey="payments"
        items={[
          {
            key: 'payments',
            label: (
              <Space>
                <CreditCardOutlined /> درگاه‌های پرداخت
              </Space>
            ),
            children: <PaymentGatewaysPanel />,
          },
          {
            key: 'sms',
            label: (
              <Space>
                <MessageOutlined /> پلتفرم‌های پیامک
              </Space>
            ),
            children: <SmsProvidersPanel />,
          },
          {
            key: 'webhooks',
            label: (
              <Space>
                <LinkOutlined /> وب‌هوک‌ها و کال‌بک
              </Space>
            ),
            children: <WebhooksPanel />,
          },
          // {
          //   key: 'security',
          //   label: (
          //     <Space>
          //       <SafetyOutlined /> امنیت و کلیدها
          //     </Space>
          //   ),
          //   children: <SecurityPanel />,
          // }, // حذف شد
          {
            key: 'logs',
            label: (
              <Space>
                <FileSearchOutlined /> گزارش‌ها و عیب‌یابی
              </Space>
            ),
            children: <LogsPanel />,
          },
        ]}
      />
    </div>
  );
}

// ————————————————————————————————
// Payments UI
// ————————————————————————————————

function PaymentGatewaysPanel() {
  const [selected, setSelected] = useState<PaymentProvider>('zarinpal');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const providers: { key: PaymentProvider; label: string; group: 'direct' | 'psp' }[] = [
    { key: 'zarinpal', label: 'زرین‌پال', group: 'psp' },
    { key: 'zibal', label: 'زیبال', group: 'psp' },
    { key: 'nextpay', label: 'نکست‌پی', group: 'psp' },
    { key: 'idpay', label: 'آی‌دی‌پی', group: 'psp' },
    { key: 'payir', label: 'پی‌دات‌آی‌آر', group: 'psp' },
    { key: 'saman', label: 'سامان (شتاب)', group: 'direct' },
    { key: 'mellat', label: 'ملت', group: 'direct' },
    { key: 'parsian', label: 'پارسیان', group: 'direct' },
    { key: 'sadad', label: 'سداد (ملی)', group: 'direct' },
    { key: 'sepehr', label: 'سپهر صادرات', group: 'direct' },
  ];

  const selectedProviderMeta = useMemo(
    () => providers.find((p) => p.key === selected),
    [providers, selected]
  );

  const requiredFields = useMemo(() => {
    // Map minimal required fields based on provider type
    if (selectedProviderMeta?.group === 'direct') {
      return ['terminalId', 'merchantId', 'username', 'password'] as const;
    }
    return ['merchantId', 'apiKey'] as const;
  }, [selectedProviderMeta]);

  const onSave = () => {
    const values = form.getFieldsValue();
    const ready = requiredFields.every((f) => values[f]);
    if (!ready) message.warning('برخی فیلدهای ضروری خالی است');
    setLoading(true);
    fetch(`/api/integrations/payment`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        provider: selected,
        enabled: values.enabled,
        sandbox: values.sandbox,
        settings: {
          timeout: values.timeout ? Number(values.timeout) : undefined,
        },
        secrets:
          selectedProviderMeta?.group === 'direct'
            ? {
                terminalId: values.terminalId,
                merchantId: values.merchantId,
                username: values.username,
                password: values.password,
              }
            : {
                merchantId: values.merchantId,
                apiKey: values.apiKey,
              },
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then(() => message.success('ذخیره شد'))
      .catch(() => message.error('خطا در ذخیره تنظیمات'))
      .finally(() => setLoading(false));
  };

  const onTest = () => {
    const values = form.getFieldsValue();
    const ready = requiredFields.every((f) => values[f]);
    if (!ready) {
      message.error('ابتدا فیلدهای ضروری را تکمیل کنید');
      return;
    }
    message.loading({ content: 'در حال تست اتصال...', key: 'test', duration: 0 });
    setTimeout(() => {
      message.success({ content: 'اتصال اولیه موفق بود (نمونه آزمایشی)', key: 'test' });
    }, 800);
  };

  const callbackPath = `/api/integrations/payment/callback/${selected}`;

  useEffect(() => {
    // Load current config
    setLoading(true);
    fetch(`/api/integrations/payment?provider=${selected}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg) {
          form.setFieldsValue({
            enabled: cfg.enabled,
            sandbox: cfg.sandbox,
            timeout: cfg.settings?.timeout,
          });
        } else {
          form.resetFields();
          form.setFieldsValue({ enabled: false, sandbox: true });
        }
      })
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={8} lg={6}>
        <Card title={
          <Space>
            <SettingOutlined /> انتخاب ارائه‌دهنده
          </Space>
        }>
          <Title level={5} style={{ marginTop: 0 }}>واسط‌ها (PSP)</Title>
          <Space wrap>
            {providers
              .filter((p) => p.group === 'psp')
              .map((p) => (
                <Button
                  key={p.key}
                  type={selected === p.key ? 'primary' : 'default'}
                  onClick={() => setSelected(p.key)}
                  icon={<CreditCardOutlined />}
                >
                  {p.label}
                </Button>
              ))}
          </Space>

          <Divider />
          <Title level={5}>مستقیم (شاپرک)</Title>
          <Space wrap>
            {providers
              .filter((p) => p.group === 'direct')
              .map((p) => (
                <Button
                  key={p.key}
                  type={selected === p.key ? 'primary' : 'default'}
                  onClick={() => setSelected(p.key)}
                  icon={<CreditCardOutlined />}
                >
                  {p.label}
                </Button>
              ))}
          </Space>
        </Card>
      </Col>

      <Col xs={24} md={16} lg={18}>
        <Card
          title={
            <Space>
              <ThunderboltOutlined /> پیکربندی — {selectedProviderMeta?.label}
            </Space>
          }
          extra={
            <Space>
              <Tag color={selectedProviderMeta?.group === 'direct' ? 'geekblue' : 'green'}>
                {selectedProviderMeta?.group === 'direct' ? 'مستقیم' : 'PSP'}
              </Tag>
            </Space>
          }
        >
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <AlertBar provider={selected} />
            </Col>
            <Col xs={24} lg={14}>
              <Form form={form} layout="vertical" initialValues={{ enabled: false, sandbox: true }} disabled={loading}>
                <Row gutter={12}>
                  <Col xs={12}>
                    <Form.Item label="فعال" name="enabled" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                  </Col>
                  <Col xs={12}>
                    <Form.Item label="حالت سندباکس" name="sandbox" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                  </Col>
                </Row>

                {/* Required fields vary by provider type */}
                {selectedProviderMeta?.group === 'direct' ? (
                  <>
                    <Form.Item label="Terminal ID" name="terminalId" required>
                      <Input placeholder="مثال: 12345678" />
                    </Form.Item>
                    <Form.Item label="Merchant ID" name="merchantId" required>
                      <Input placeholder="مثال: A1B2C3D4" />
                    </Form.Item>
                    <Form.Item label="نام کاربری" name="username" required>
                      <Input placeholder="نام کاربری درگاه" />
                    </Form.Item>
                    <Form.Item label="رمز عبور" name="password" required>
                      <Input.Password placeholder="رمز عبور" />
                    </Form.Item>
                  </>
                ) : (
                  <>
                    <Form.Item label="Merchant ID" name="merchantId" required>
                      <Input placeholder="کلید پذیرنده" />
                    </Form.Item>
                    <Form.Item label="API Key" name="apiKey" required>
                      <Input.Password placeholder="کلید API" />
                    </Form.Item>
                  </>
                )}

                <Form.Item label="Timeout (ثانیه)" name="timeout">
                  <Input type="number" min={5} max={120} placeholder="30" />
                </Form.Item>

                <Space>
                  <Button type="primary" icon={<SaveOutlined />} onClick={onSave} loading={loading}>
                    ذخیره
                  </Button>
                  <Button icon={<ExperimentOutlined />} onClick={onTest}>
                    تست اتصال
                  </Button>
                </Space>
              </Form>
            </Col>
            <Col xs={24} lg={10}>
              <Card size="small" title="آدرس کال‌بک (Callback)">
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <Text type="secondary">برای موفق/ناموفق شدن تراکنش:</Text>
                  <Input value={callbackPath} readOnly />
                  <Button
                    icon={<CopyOutlined />}
                    onClick={() => {
                      navigator.clipboard.writeText(callbackPath);
                      message.success('کپی شد');
                    }}
                  >
                    کپی لینک
                  </Button>
                </Space>
              </Card>

              <Divider />
              <Card size="small" title="راهنما">
                <Text>
                  فیلدهای نمایش‌داده‌شده بر اساس نوع ارائه‌دهنده تغییر می‌کنند. اتصال واقعی در مراحل بعدی پیاده‌سازی خواهد شد.
                </Text>
              </Card>
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
}

function AlertBar({ provider }: { provider: PaymentProvider }) {
  const hint =
    provider === 'zarinpal'
      ? 'برای زرین‌پال، Merchant ID کافی است؛ در صورت نیاز API Key را نیز وارد کنید.'
      : provider === 'saman'
      ? 'برای اتصال مستقیم سامان معمولاً Terminal ID و Merchant ID به‌همراه نام کاربری و رمز عبور لازم است.'
      : 'اطلاعات موردنیاز را از پنل ارائه‌دهنده دریافت کنید.';
  return (
    <Card size="small" style={{ background: '#fafafa' }}>
      <Space>
        <Tooltip title="راهنمای پیکربندی">
          <SettingOutlined />
        </Tooltip>
        <Text>{hint}</Text>
      </Space>
    </Card>
  );
}

// ————————————————————————————————
// SMS UI
// ————————————————————————————————

function SmsProvidersPanel() {
  const [selected, setSelected] = useState<SmsProvider>('smsir');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const providers: { key: SmsProvider; label: string }[] = [
    { key: 'smsir', label: 'SMS.ir' },
    { key: 'kavenegar', label: 'کاوه‌نگار' },
    { key: 'ghasedak', label: 'قاصدک' },
    { key: 'faraz', label: 'فراز اس‌ام‌اس' },
    { key: 'melipayamak', label: 'ملی‌پیامک' },
  ];

  const onSave = () => {
    const values = form.getFieldsValue();
    setLoading(true);
    fetch(`/api/integrations/sms`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        provider: selected,
        enabled: values.enabled,
        settings: {
          otp: !!values.otp,
          sender: values.sender,
          templateId: values.templateId,
        },
        secrets: { apiKey: values.apiKey },
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then(() => message.success('ذخیره شد'))
      .catch(() => message.error('خطا در ذخیره تنظیمات'))
      .finally(() => setLoading(false));
  };
  const onTest = () => {
    message.loading({ content: 'ارسال پیام آزمایشی...', key: 'sms', duration: 0 });
    setTimeout(() => {
      message.success({ content: 'پیامک آزمایشی ارسال شد (نمونه)', key: 'sms' });
    }, 800);
  };

  const callbackPath = `/api/integrations/sms/callback/${selected}`;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/integrations/sms?provider=${selected}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg) {
          form.setFieldsValue({
            enabled: cfg.enabled,
            otp: cfg.settings?.otp,
            sender: cfg.settings?.sender,
            templateId: cfg.settings?.templateId,
          });
        } else {
          form.resetFields();
          form.setFieldsValue({ enabled: false });
        }
      })
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={8} lg={6}>
        <Card title={
          <Space>
            <SettingOutlined /> انتخاب پلتفرم
          </Space>
        }>
          <Space wrap>
            {providers.map((p) => (
              <Button
                key={p.key}
                type={selected === p.key ? 'primary' : 'default'}
                onClick={() => setSelected(p.key)}
                icon={<MessageOutlined />}
              >
                {p.label}
              </Button>
            ))}
          </Space>
        </Card>
      </Col>
      <Col xs={24} md={16} lg={18}>
        <Card title={
          <Space>
            <MessageOutlined /> پیکربندی — {providers.find((p) => p.key === selected)?.label}
          </Space>
        }>
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Form form={form} layout="vertical" initialValues={{ enabled: false }} disabled={loading}>
                <Row gutter={12}>
                  <Col xs={12}>
                    <Form.Item label="فعال" name="enabled" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                  </Col>
                  <Col xs={12}>
                    <Form.Item label="ارسال OTP" name="otp" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label="API Key" name="apiKey" required>
                  <Input.Password placeholder="کلید API" />
                </Form.Item>
                <Form.Item label="ارسال‌کننده (Line Number)" name="sender">
                  <Input placeholder="مثال: 3000xxx" />
                </Form.Item>
                <Form.Item label="Template ID (OTP)" name="templateId">
                  <Input placeholder="در صورت استفاده از الگو" />
                </Form.Item>
                <Space>
                  <Button type="primary" icon={<SaveOutlined />} onClick={onSave} loading={loading}>
                    ذخیره
                  </Button>
                  <Button icon={<ExperimentOutlined />} onClick={onTest}>
                    ارسال تست
                  </Button>
                </Space>
              </Form>
            </Col>
            <Col xs={24} lg={10}>
              <Card size="small" title="کال‌بک وضعیت پیامک">
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <Text type="secondary">برای دریافت وضعیت رسید پیام:</Text>
                  <Input value={callbackPath} readOnly />
                  <Button
                    icon={<CopyOutlined />}
                    onClick={() => {
                      navigator.clipboard.writeText(callbackPath);
                      message.success('کپی شد');
                    }}
                  >
                    کپی لینک
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
}

// ————————————————————————————————
// Webhooks UI
// ————————————————————————————————

function WebhooksPanel() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const events = [
    { key: 'payment.success', label: 'موفقیت پرداخت' },
    { key: 'payment.failed', label: 'شکست پرداخت' },
    { key: 'sms.delivered', label: 'تحویل پیامک' },
    { key: 'sms.failed', label: 'شکست پیامک' },
  ];

  useEffect(() => {
    setLoading(true);
    fetch('/api/integrations/webhooks')
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        const init: any = {};
        rows.forEach((r: any) => {
          init[`${r.event}_url`] = r.url;
          init[`${r.event}_enabled`] = r.enabled;
        });
        form.setFieldsValue(init);
      })
      .finally(() => setLoading(false));
  }, []);

  const onSave = () => {
    const values = form.getFieldsValue();
    const payload = events.map((e) => ({
      event: e.key,
      url: values[`${e.key}_url`],
      enabled: !!values[`${e.key}_enabled`],
    }));
    setLoading(true);
    fetch('/api/integrations/webhooks', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then(() => message.success('ذخیره شد'))
      .catch(() => message.error('خطا در ذخیره'))
      .finally(() => setLoading(false));
  };

  return (
    <Card>
      <Title level={5}>مدیریت رویدادها</Title>
      <Form form={form} layout="vertical" disabled={loading}>
        <Row gutter={[16, 16]}>
          {events.map((evt) => (
            <Col xs={24} md={12} key={evt.key}>
              <Card size="small" title={evt.label}>
                <Form.Item label="Endpoint URL" name={`${evt.key}_url`}>
                  <Input placeholder="https://example.com/webhook" />
                </Form.Item>
                <Form.Item label="فعال" name={`${evt.key}_enabled`} valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Card>
            </Col>
          ))}
        </Row>
        <Button type="primary" onClick={onSave} loading={loading}>
          ذخیره
        </Button>
      </Form>
    </Card>
  );
}

// ————————————————————————————————
// حذف شد: Security UI
// ————————————————————————————————

// ————————————————————————————————
// Logs UI
// ————————————————————————————————

function LogsPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = (source?: string) => {
    setLoading(true);
    const url = source ? `/api/integrations/logs?source=${source}` : '/api/integrations/logs';
    fetch(url)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => setRows(list))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Card>
      <Space direction="vertical" size={12} style={{ width: '100%' }}>
        <Title level={5}>گزارش‌ها</Title>
        <Space>
          <Button onClick={() => load()} loading={loading}>همه</Button>
          <Button onClick={() => load('payment')} loading={loading}>پرداخت</Button>
          <Button onClick={() => load('sms')} loading={loading}>پیامک</Button>
        </Space>
        {rows.length === 0 ? (
          <Empty description="گزارشی یافت نشد" />
        ) : (
          <div style={{ maxHeight: 360, overflow: 'auto' }}>
            {rows.map((r) => (
              <Card size="small" key={r.id} style={{ marginBottom: 8 }}>
                <Space direction="vertical" size={4} style={{ width: '100%' }}>
                  <Space>
                    <Tag color={r.level === 'error' ? 'red' : r.level === 'warn' ? 'orange' : 'blue'}>{r.level}</Tag>
                    <Text type="secondary">{new Date(r.createdAt).toLocaleString()}</Text>
                    {r.provider && <Tag>{r.provider}</Tag>}
                    <Tag>{r.source}</Tag>
                  </Space>
                  <Text>{r.message}</Text>
                  {r.data && (
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(r.data, null, 2)}</pre>
                  )}
                </Space>
              </Card>
            ))}
          </div>
        )}
      </Space>
    </Card>
  );
}
