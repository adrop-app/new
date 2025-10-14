import { Form, Input, Button, Card, App } from 'antd';
import { LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import { useState } from 'react';

export default function ChangePasswordTab() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      // دریافت توکن از localStorage
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        message.error('لطفاً مجدداً وارد شوید');
        setLoading(false);
        return;
      }
      
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        message.success('رمز عبور با موفقیت تغییر یافت!');
        form.resetFields();
      } else {
        message.error(data.error || data.message || 'خطا در تغییر رمز عبور');
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px' }}>
      <Card title="تغییر رمز عبور" style={{ width: '100%' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label="رمز عبور فعلی"
            name="currentPassword"
            rules={[
              { required: true, message: 'رمز عبور فعلی را وارد کنید' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="رمز عبور فعلی"
              iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item
            label="رمز عبور جدید"
            name="newPassword"
            rules={[
              { required: true, message: 'رمز عبور جدید را وارد کنید' },
              { min: 8, message: 'رمز عبور باید حداقل 8 کاراکتر باشد' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: 'رمز عبور باید شامل حروف کوچک، بزرگ و عدد باشد'
              }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="رمز عبور جدید"
              iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item
            label="تکرار رمز عبور جدید"
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'تکرار رمز عبور را وارد کنید' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('رمز عبور و تکرار آن یکسان نیستند'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="تکرار رمز عبور جدید"
              iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item style={{ marginTop: '24px' }}>
            <Button type="primary" htmlType="submit" loading={loading} block>
              تغییر رمز عبور
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
