import { Card, Switch, Button, Input, message, QRCode, Typography, Alert } from 'antd';
import { SafetyOutlined, MobileOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';

const { Text, Title } = Typography;

export default function TwoFATab() {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState(''); // اضافه کردن state برای secret
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // بررسی وضعیت 2FA
    const check2FAStatus = async () => {
      try {
        const res = await fetch('/api/auth/2fa/status');
        const data = await res.json();
        if (data.success) {
          setIs2FAEnabled(data.enabled);
        }
      } catch (error) {
        console.error('خطا در بررسی وضعیت 2FA:', error);
      }
    };
    check2FAStatus();
  }, []);

  const handleEnable2FA = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'app' }) // مشخص کردن نوع
      });
      const data = await res.json();
      if (data.success) {
        setQrCode(data.qrCode);
        setSecret(data.manualEntryKey); // ذخیره secret برای verify
        message.success('QR Code برای تنظیم 2FA تولید شد');
      } else {
        message.error(data.error || 'خطا در تولید QR Code');
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور');
    }
    setLoading(false);
  };

  const handleVerify2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      message.error('کد تأیید 6 رقمی را وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: verificationCode, 
          method: 'app',
          secret: secret // استفاده از secret ذخیره شده
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIs2FAEnabled(true);
        setQrCode('');
        setSecret(''); // پاک کردن secret
        setVerificationCode('');
        message.success('احراز هویت دو مرحله‌ای با موفقیت فعال شد!');
      } else {
        message.error(data.error || 'کد تأیید اشتباه است');
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور');
    }
    setLoading(false);
  };

  const handleDisable2FA = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.success) {
        setIs2FAEnabled(false);
        message.success('احراز هویت دو مرحله‌ای غیرفعال شد');
      } else {
        message.error(data.error || 'خطا در غیرفعال کردن 2FA');
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px' }}>
      <Card title="احراز هویت دو مرحله‌ای (2FA)" style={{ width: '100%' }}>
        <div style={{ marginBottom: '24px' }}>
          <Alert
            message="امنیت بالا"
            description="احراز هویت دو مرحله‌ای امنیت حساب شما را بهبود می‌بخشد. حتی اگر رمز عبور شما فاش شود، هیچ‌کس نمی‌تواند وارد حساب شما شود."
            type="info"
            showIcon
            icon={<SafetyOutlined />}
          />
        </div>

        {!is2FAEnabled ? (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <Text>وضعیت فعلی: </Text>
              <Text type="danger">غیرفعال</Text>
            </div>

            {!qrCode ? (
              <Button 
                type="primary" 
                icon={<MobileOutlined />}
                onClick={handleEnable2FA}
                loading={loading}
                block
              >
                فعال‌سازی احراز هویت دو مرحله‌ای
              </Button>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <Title level={5}>QR Code را با اپلیکیشن Authenticator اسکن کنید</Title>
                <div style={{ marginBottom: '16px' }}>
                  <QRCode value={qrCode} size={200} />
                </div>
                <Text type="secondary" style={{ display: 'block', marginBottom: '16px' }}>
                  اپلیکیشن‌های پیشنهادی: Google Authenticator، Authy، Microsoft Authenticator
                </Text>
                <Input
                  placeholder="کد 6 رقمی از اپلیکیشن را وارد کنید"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  style={{ marginBottom: '16px' }}
                  maxLength={6}
                />
                <Button 
                  type="primary" 
                  onClick={handleVerify2FA}
                  loading={loading}
                  block
                >
                  تأیید و فعال‌سازی
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <Text>وضعیت فعلی: </Text>
              <Text type="success">فعال</Text>
            </div>
            <Alert
              message="احراز هویت دو مرحله‌ای فعال است"
              description="حساب شما با احراز هویت دو مرحله‌ای محافظت می‌شود."
              type="success"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <Button 
              danger 
              onClick={handleDisable2FA}
              loading={loading}
              block
            >
              غیرفعال کردن احراز هویت دو مرحله‌ای
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
