import { Form, Input, Button, Upload, Row, Col, Card, Typography, App } from 'antd';
import { UploadOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import MapModal from '@/components/common/MapModal';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function RestaurantProfileTab() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [restaurantData, setRestaurantData] = useState<any>(null);
  const [logoFile, setLogoFile] = useState<any>(null);
  const [faviconFile, setFaviconFile] = useState<any>(null);
  const [mapLocation, setMapLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapModalVisible, setMapModalVisible] = useState(false);

  // بارگذاری اطلاعات رستوران
  useEffect(() => {
    const loadRestaurantData = async () => {
      try {
        const res = await fetch('/api/settings/restaurant');
        const data = await res.json();
        if (data.success) {
          setRestaurantData(data.restaurant);
          form.setFieldsValue(data.restaurant);
          if (data.restaurant.location) {
            setMapLocation(data.restaurant.location);
          }
        }
      } catch (error) {
        console.error('خطا در دریافت اطلاعات رستوران:', error);
      }
    };
    loadRestaurantData();
  }, [form]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const formData = new FormData();
      
      // اضافه کردن اطلاعات متنی
      Object.keys(values).forEach(key => {
        if (values[key]) {
          formData.append(key, values[key]);
        }
      });
      
      // اضافه کردن موقعیت نقشه
      if (mapLocation) {
        formData.append('location', JSON.stringify(mapLocation));
      }
      
      // اضافه کردن لوگو
      if (logoFile) {
        formData.append('logo', logoFile);
      }
      
      // اضافه کردن فاو ایکون
      if (faviconFile) {
        formData.append('favicon', faviconFile);
      }

      const res = await fetch('/api/settings/restaurant', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      if (data.success) {
        message.success('اطلاعات رستوران با موفقیت بروزرسانی شد!');
        setRestaurantData({ ...restaurantData, ...values });
        
        // بروزرسانی عنوان صفحه با نام جدید رستوران
        if (values.name) {
          document.title = `${values.name} - پنل مدیریت`;
        }
      } else {
        message.error(data.message || 'خطا در بروزرسانی اطلاعات');
      }
    } catch (error) {
      message.error('خطا در ارتباط با سرور');
    }
    setLoading(false);
  };

  const handleMapClick = () => {
    setMapModalVisible(true);
  };

  const handleLocationSelect = (location: { lat: number; lng: number; address?: string }) => {
    setMapLocation(location);
    message.success('موقعیت رستوران انتخاب شد');
    if (location.address) {
      message.info(`آدرس: ${location.address}`);
    }
  };

  const logoProps = {
    beforeUpload: (file: any) => {
      setLogoFile(file);
      return false;
    },
    fileList: logoFile ? [logoFile] : [],
  };

  const faviconProps = {
    beforeUpload: (file: any) => {
      setFaviconFile(file);
      return false;
    },
    fileList: faviconFile ? [faviconFile] : [],
  };

  return (
    <div style={{ padding: '20px' }}>
      <Title level={4}>اطلاعات رستوران</Title>
      
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          name: 'A-DROP',
          description: '',
          address: '',
          phone: '',
          email: '',
          domain: '',
        }}
      >
        <Row gutter={[16, 16]}>
          {/* اطلاعات اصلی */}
          <Col xs={24} lg={12}>
            <Card title="اطلاعات اصلی" size="small">
              <Form.Item
                label="نام رستوران"
                name="name"
                rules={[{ required: true, message: 'نام رستوران الزامی است' }]}
              >
                <Input placeholder="نام رستوران خود را وارد کنید" />
              </Form.Item>

              <Form.Item label="توضیحات رستوران" name="description">
                <TextArea rows={4} placeholder="توضیحات کوتاهی درباره رستوران..." />
              </Form.Item>

              <Form.Item
                label="آدرس"
                name="address"
                rules={[{ required: true, message: 'آدرس الزامی است' }]}
              >
                <TextArea rows={2} placeholder="آدرس کامل رستوران" />
              </Form.Item>

              <Form.Item label="شماره تلفن" name="phone">
                <Input placeholder="0912xxxxxxx" />
              </Form.Item>

              <Form.Item label="ایمیل" name="email" rules={[{ type: 'email' }]}>
                <Input placeholder="info@restaurant.com" />
              </Form.Item>
            </Card>
          </Col>

          {/* تصاویر و دامین */}
          <Col xs={24} lg={12}>
            <Card title="تصاویر و دامین" size="small">
              <Form.Item label="لوگوی رستوران">
                <Upload {...logoProps} accept="image/*">
                  <Button icon={<UploadOutlined />}>انتخاب لوگو</Button>
                </Upload>
              </Form.Item>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '16px' }}>
                فرمت‌های پشتیبانی شده: JPG, PNG, GIF (حداکثر 2MB)
              </Text>

              <Form.Item label="Favicon رستوران">
                <Upload {...faviconProps} accept="image/*">
                  <Button icon={<UploadOutlined />}>انتخاب Favicon</Button>
                </Upload>
              </Form.Item>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '16px' }}>
                فرمت‌های پشتیبانی شده: ICO, PNG (16x16 یا 32x32 پیکسل)
              </Text>

              <Form.Item label="دامین اختصاصی" name="domain">
                <Input 
                  placeholder="myrestaurant.com" 
                  addonBefore="https://"
                />
              </Form.Item>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '16px' }}>
                با ثبت دامین، نرم‌افزار روی دامین شما قابل دسترسی خواهد بود
              </Text>

              {/* موقعیت نقشه */}
              <Form.Item label="موقعیت رستوران">
                <Button 
                  icon={<EnvironmentOutlined />} 
                  onClick={handleMapClick}
                  style={{ width: '100%' }}
                >
                  {mapLocation ? 'ویرایش موقعیت' : 'انتخاب موقعیت از نقشه'}
                </Button>
              </Form.Item>
              {mapLocation && (
                <div style={{ 
                  padding: '8px', 
                  backgroundColor: '#f6f6f6', 
                  borderRadius: '4px',
                  fontSize: '12px',
                  marginBottom: '16px'
                }}>
                  <Text>عرض جغرافیایی: {mapLocation.lat.toFixed(6)}</Text><br />
                  <Text>طول جغرافیایی: {mapLocation.lng.toFixed(6)}</Text>
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* دکمه ذخیره */}
        <Form.Item style={{ marginTop: '24px', textAlign: 'center' }}>
          <Button type="primary" htmlType="submit" loading={loading} size="large">
            ذخیره تغییرات
          </Button>
        </Form.Item>
      </Form>

      {/* نمایش اطلاعات فعلی */}
      {restaurantData && (
        <Card title="اطلاعات فعلی رستوران" style={{ marginTop: '24px' }}>
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Text strong>نام فعلی: </Text>
              <Text>{restaurantData.name || 'A-DROP'}</Text>
            </Col>
            <Col span={8}>
              <Text strong>دامین: </Text>
              <Text>{restaurantData.domain || 'تنظیم نشده'}</Text>
            </Col>
            <Col span={8}>
              <Text strong>وضعیت: </Text>
              <Text style={{ color: '#52c41a' }}>فعال</Text>
            </Col>
          </Row>
        </Card>
      )}
      
      <MapModal
        visible={mapModalVisible}
        onClose={() => setMapModalVisible(false)}
        onLocationSelect={handleLocationSelect}
        initialLocation={mapLocation}
      />
    </div>
  );
}
