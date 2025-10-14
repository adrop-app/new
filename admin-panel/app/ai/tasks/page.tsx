"use client"

import React, { useEffect, useState } from 'react'
import { Card, Table, Tag, Space, Button, message, Typography } from 'antd'

type Task = {
  id: string
  tenantId: string
  type: 'service' | 'order_draft'
  status: 'open' | 'ack' | 'done' | 'rejected'
  assignee?: string | null
  payload: any
  createdAt: string
  updatedAt: string
}

const { Title, Text } = Typography

async function api(path: string, opts?: RequestInit) {
  const res = await fetch(path, { cache: 'no-store', ...opts })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export default function AiTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    try {
      setLoading(true)
      const j = await api('/api/ai/tasks?status=open')
      if (j?.success) setTasks(j.data || [])
      else setTasks(j || [])
    } catch (e) {
      message.error('خطا در بارگذاری تسک‌ها')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const update = async (id: string, patch: Partial<Task>) => {
    try {
      await api('/api/ai/tasks', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...patch }) })
      message.success('بروزرسانی انجام شد')
      await load()
    } catch {
      message.error('بروزرسانی ناموفق بود')
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <Card>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Title level={4} style={{ margin: 0 }}>تسک‌های هوش مصنوعی</Title>
          <Space>
            <Button onClick={load} loading={loading}>تازه‌سازی</Button>
          </Space>
        </Space>
        <Text type="secondary">درخواست‌های خدمات و پیش‌نویس سفارش‌های ایجاد‌شده توسط چت هوشمند</Text>
        <Table
          rowKey="id"
          style={{ marginTop: 16 }}
          dataSource={tasks}
          loading={loading}
          columns={[
            { title: 'شناسه', dataIndex: 'id', width: 220, ellipsis: true },
            { title: 'نوع', dataIndex: 'type', render: (v: Task['type']) => v === 'service' ? <Tag color="blue">خدمت</Tag> : <Tag color="purple">پیش‌نویس سفارش</Tag> },
            { title: 'وضعیت', dataIndex: 'status', render: (s: Task['status']) => {
              const map: any = { open: 'default', ack: 'processing', done: 'success', rejected: 'error' }
              const label: any = { open: 'باز', ack: 'در حال انجام', done: 'انجام شد', rejected: 'رد شد' }
              return <Tag color={map[s]}>{label[s] || s}</Tag>
            } },
            { title: 'شرح', dataIndex: ['payload', 'request'], ellipsis: true, render: (_: any, r: Task) => {
              if (r.type === 'service') return r.payload?.request || '-'
              if (r.type === 'order_draft') return r.payload?.text || 'پیش‌نویس سفارش'
              return '-'
            } },
            { title: 'اقلام', dataIndex: 'payload', width: 200, render: (p: any) => Array.isArray(p?.itemsHint) ? p.itemsHint.map((i:any)=> i.name).join('، ') : '-' },
            { title: 'زمان', dataIndex: 'createdAt', width: 160, render: (t: string) => new Date(t).toLocaleString('fa-IR') },
            { title: 'اقدامات', key: 'actions', width: 260, render: (_: any, r: Task) => (
              <Space wrap>
                <Button size="small" onClick={() => update(r.id, { status: 'ack' })}>تحویل به کارشناس</Button>
                <Button size="small" type="primary" onClick={() => update(r.id, { status: 'done' })}>انجام شد</Button>
                <Button size="small" danger onClick={() => update(r.id, { status: 'rejected' })}>رد</Button>
              </Space>
            )},
          ]}
        />
      </Card>
    </div>
  )
}
