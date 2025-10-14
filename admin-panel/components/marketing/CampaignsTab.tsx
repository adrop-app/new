'use client';

import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Tag, Space, Modal, Form, Input, Select, InputNumber, Spin, App } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined, PauseCircleOutlined } from '@ant-design/icons';
import FormCalendar from '@/components/common/A-Calendar/FormCalendar';

const { TextArea } = Input;

interface Campaign {
  id: string;
  name: string;
  channel: string;
  content: string;
  config?: any;
  status: string;
  budget?: number;
  schedule?: string;
  createdAt: string;
  updatedAt: string;
}

export default function CampaignsTab() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/marketing/campaigns');
      if (!response.ok) throw new Error('خطا در دریافت کمپین‌ها');
      const data = await response.json();
      setCampaigns(data);
    } catch {
      message.error('خطا در دریافت داده‌ها');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/marketing/campaigns/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('خطا در تغییر وضعیت');
      await fetchCampaigns();
      message.success('وضعیت کمپین تغییر یافت');
    } catch {
      message.error('خطا در تغییر وضعیت');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/marketing/campaigns/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('خطا در حذف کمپین');
      await fetchCampaigns();
      message.success('کمپین حذف شد');
    } catch {
      message.error('خطا در حذف کمپین');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const method = editingCampaign ? 'PUT' : 'POST';
      const url = editingCampaign ? `/api/marketing/campaigns/${editingCampaign.id}` : '/api/marketing/campaigns';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      if (!response.ok) throw new Error('خطا در ذخیره کمپین');
      await fetchCampaigns();
      setModalVisible(false);
      setEditingCampaign(null);
      form.resetFields();
      message.success(editingCampaign ? 'کمپین ویرایش شد' : 'کمپین ایجاد شد');
    } catch {
      message.error('خطا در ذخیره کمپین');
    }
  };

  const openModal = (campaign?: Campaign) => {
    setEditingCampaign(campaign || null);
    if (campaign) {
      let config: any = {};
      try { config = typeof campaign.config === 'string' ? JSON.parse(campaign.config) : (campaign.config || {}); } catch {}
      form.setFieldsValue({ 
        ...campaign, 
        schedule: campaign.schedule || '',
        config: {
          ctaLabel: config?.cta?.label,
          ctaHref: config?.cta?.href,
          perUserPerDay: config?.caps?.perUserPerDay,
          pathIncludes: (config?.triggers?.onPathIncludes || []).join(',')
        }
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const columns = [
    { title: 'نام کمپین', dataIndex: 'name', key: 'name', render: (t: string) => <strong>{t}</strong> },
    { title: 'کانال', dataIndex: 'channel', key: 'channel' },
    { title: 'وضعیت', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'RUNNING' ? 'green' : s === 'PAUSED' ? 'red' : 'default'}>{s}</Tag> },
    { title: 'بودجه', dataIndex: 'budget', key: 'budget', render: (b: number) => (b ? `${b.toLocaleString()} تومان` : '-') },
    { title: 'تاریخ ایجاد', dataIndex: 'createdAt', key: 'createdAt', render: (d: string) => new Date(d).toLocaleDateString('fa-IR') },
    {
      title: 'عملیات', key: 'actions', render: (_: any, record: Campaign) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)}>ویرایش</Button>
          {record.status === 'PAUSED' && (
            <Button size="small" type="primary" icon={<PlayCircleOutlined />} onClick={() => handleStatusChange(record.id, 'RUNNING')}>شروع</Button>
          )}
          {record.status === 'RUNNING' && (
            <Button size="small" icon={<PauseCircleOutlined />} onClick={() => handleStatusChange(record.id, 'PAUSED')}>توقف</Button>
          )}
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>حذف</Button>
        </Space>
      )
    }
  ];

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3>مدیریت کمپین‌ها</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>کمپین جدید</Button>
      </div>

      <Card>
        <Table dataSource={campaigns} columns={columns} rowKey="id" pagination={{ pageSize: 10, showSizeChanger: true }} />
      </Card>

      <Modal title={editingCampaign ? 'ویرایش کمپین' : 'کمپین جدید'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingCampaign(null); form.resetFields(); }} footer={null} width={600}>
        <Form form={form} layout="vertical" onFinish={(v)=>{
          const cfg: any = {}
          if (v.config) {
            if (v.config.ctaLabel || v.config.ctaHref) cfg.cta = { label: v.config.ctaLabel, href: v.config.ctaHref }
            if (v.config.perUserPerDay != null) cfg.caps = { perUserPerDay: Number(v.config.perUserPerDay) }
            if (v.config.pathIncludes) cfg.triggers = { onPathIncludes: String(v.config.pathIncludes).split(',').map((s:string)=>s.trim()).filter(Boolean) }
          }
          const payload = { ...v, config: cfg }
          delete (payload as any).config?.ctaLabel
          delete (payload as any).config?.ctaHref
          delete (payload as any).config?.perUserPerDay
          delete (payload as any).config?.pathIncludes
          handleSubmit(payload)
        }}>
          <Form.Item name="name" label="نام کمپین" rules={[{ required: true, message: 'نام کمپین الزامی است' }]}>
            <Input placeholder="نام کمپین را وارد کنید" />
          </Form.Item>

          <Form.Item name="schedule" label="زمان‌بندی">
            <FormCalendar language="fa" placeholder="تاریخ زمان‌بندی" />
          </Form.Item>

          <Form.Item name="channel" label="کانال" rules={[{ required: true, message: 'کانال الزامی است' }]}>
            <Select
              placeholder="کانال را انتخاب کنید"
              options={[
                { value: 'SMS', label: 'پیامک' },
                { value: 'EMAIL', label: 'ایمیل' },
                { value: 'PUSH', label: 'اعلان' },
                { value: 'IN_APP', label: 'درون‌برنامه' },
                { value: 'POPUP', label: 'پاپ‌آپ' },
                { value: 'BANNER', label: 'بنر' }
              ]}
            />
          </Form.Item>

          <Form.Item name="content" label="محتوای کمپین" rules={[{ required: true, message: 'محتوا الزامی است' }]}>
            <TextArea rows={4} placeholder="محتوای کمپین را وارد کنید" />
          </Form.Item>

          {/* Config for IN_APP/POPUP */}
          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.channel !== cur.channel}>
            {({ getFieldValue }) => {
              const ch = getFieldValue('channel')
              if (!['IN_APP','POPUP','BANNER'].includes(ch)) return null
              return (
                <Card size="small" style={{ marginBottom: 12 }} title="تنظیمات نمایش">
                  <Form.Item label="برچسب دکمه" name={[ 'config','ctaLabel' ]}>
                    <Input placeholder="مثال: مشاهده" />
                  </Form.Item>
                  <Form.Item label="لینک دکمه" name={[ 'config','ctaHref' ]}>
                    <Input placeholder="مثال: /menu یا https://..." />
                  </Form.Item>
                  <Form.Item label="محدودیت نمایش روزانه هر کاربر" name={[ 'config','perUserPerDay' ]}>
                    <InputNumber min={0} style={{ width: '100%' }} placeholder="پیش‌فرض: 1" />
                  </Form.Item>
                  <Form.Item label="نمایش در مسیرها (جدا با ,)" name={[ 'config','pathIncludes' ]}>
                    <Input placeholder="مثال: /orders,/dashboard" />
                  </Form.Item>
                </Card>
              )
            }}
          </Form.Item>

          <Form.Item name="budget" label="بودجه (تومان)">
            <InputNumber style={{ width: '100%' }} placeholder="بودجه کمپین" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
          </Form.Item>

          <Form.Item name="status" label="وضعیت" rules={[{ required: true, message: 'وضعیت الزامی است' }]}>
            <Select
              placeholder="وضعیت را انتخاب کنید"
              options={[
                { value: 'DRAFT', label: 'پیش‌نویس' },
                { value: 'SCHEDULED', label: 'زمان‌بندی شده' },
                { value: 'RUNNING', label: 'در حال اجرا' },
                { value: 'PAUSED', label: 'متوقف' }
              ]}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">{editingCampaign ? 'ویرایش' : 'ایجاد'}</Button>
              <Button onClick={() => { setModalVisible(false); setEditingCampaign(null); form.resetFields(); }}>انصراف</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
