"use client"

import React, { useEffect, useMemo, useState } from 'react'
import { Card, Select, Button, Spin, Empty, App, Form, Input, Alert, Space } from 'antd'
import { apiGet, apiPost, API_ENDPOINTS, Table } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import Link from 'next/link'
import { ACalendar } from '@/components/A-Calendar'
import moment from 'moment-jalaali'

// تنظیم moment-jalaali
moment.loadPersian({ usePersianDigits: false, dialect: 'persian-modern' })

export default function ReservationPage() {
  const { message } = App.useApp()
  const auth = useAuthStore()
  // Start with empty date to avoid SSR/CSR mismatch; user selects it
  const [date, setDate] = useState<string>('')
  const [partySize, setPartySize] = useState(2)
  const [tables, setTables] = useState<Table[]>([])
  // const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [selectedTableId, setSelectedTableId] = useState<string | undefined>()
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([])
  // Default reservation notes placeholder (user can edit or clear)
  const [notes, setNotes] = useState<string>("")
  const [time, setTime] = useState<string | undefined>(undefined)
  const [endTime, setEndTime] = useState<string | undefined>(undefined)
  const [customerForm] = Form.useForm()
  const [needsAuth, setNeedsAuth] = useState(false)
  const [mounted, setMounted] = useState(false)

  const loadTables = async () => {
    try {
      const result: any = await apiGet<any>(API_ENDPOINTS.TABLES_PUBLIC)
      // Admin public API returns { success, tables: [...] }
      const arr: any[] = Array.isArray(result)
        ? result
        : (Array.isArray(result?.tables)
            ? result.tables
            : (Array.isArray(result?.data) ? result.data : []))
      setTables((arr as unknown as Table[]) || [])
    } catch (e: any) {
      console.error('Tables fetch error:', e)
      setTables([])
    }
  }

  // Check available tables for selected date/time/partySize
  const [availableTableIds, setAvailableTableIds] = useState<string[]>([])
  const checkAvailability = async () => {
    if (!time || !endTime) return
    if (!tables?.length) return
    if (needsAuth && !auth.user) return
    setChecking(true)
    try {
      const params = new URLSearchParams({ 
        date: moment(date).format('jYYYY/jMM/jDD'), // تبدیل به فرمت شمسی
        time, 
        endTime,
        partySize: String(partySize) 
      })
      const res: any = await apiGet<any>(`${API_ENDPOINTS.RESERVATION_AVAILABILITY}?${params}`)
      
      // Handle the availability API response format
      const data = res?.data || res
      let ids: string[] = []
      
      if (Array.isArray(data)) {
        // If data is time slots array, get available tableIds from all slots
        const allTableIds = new Set<string>()
        data.forEach((slot: any) => {
          if (slot.available && Array.isArray(slot.tableIds)) {
            slot.tableIds.forEach((id: string) => allTableIds.add(id))
          }
        })
        ids = Array.from(allTableIds)
      } else if (data?.availableTables) {
        // If data has availableTables property
        ids = Array.isArray(data.availableTables) 
          ? data.availableTables.map((t: any) => t.id || t)
          : []
      }
      
      setAvailableTableIds(ids)
      setNeedsAuth(false)
    } catch (e: any) {
      console.error('❌ check-availability error:', e)
      setAvailableTableIds([])
      if (typeof e?.message === 'string' && e.message.includes('401')) {
        setNeedsAuth(true)
      }
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => { 
    loadTables() 
  }, [])
  useEffect(() => { setMounted(true) }, [])
  
  // Reset selected table when key inputs change
  useEffect(() => { 
    setSelectedTableId(undefined)
    setSelectedTableIds([])
  }, [date, partySize, time])

  // Auto-check availability when date and times are selected
  useEffect(() => {
    if (mounted && time && endTime && date) {
      checkAvailability()
    }
  }, [time, endTime, date, mounted])

  // Ensure auth state is loaded on mount (in case of page refresh)
  useEffect(() => {
    auth.fetchUser?.()
  }, [])

  // If we previously needed auth and the user just logged in, try the API again
  useEffect(() => {
    if (needsAuth && auth.user) {
      checkAvailability()
    }
  }, [auth.user, needsAuth])

  const reserve = async () => {
    if (!time) {
      message.error('لطفاً ساعت شروع را انتخاب کنید')
      return
    }
    if (!endTime) {
      message.error('لطفاً ساعت پایان را انتخاب کنید')
      return
    }
    const availableIds = new Set(availableTableIds)
    const tablesForTime = tables.filter(t => availableIds.has(t.id))
    if (!tablesForTime.length) {
      message.error('برای این تاریخ/ساعت، میزی موجود نیست')
      return
    }
    
    const finalTableIds = selectedTableIds.length > 0 ? selectedTableIds : (selectedTableId ? [selectedTableId] : [])
    if (!finalTableIds.length) {
      message.error('لطفاً حداقل یک میز انتخاب کنید')
      return
    }
    
    const { name, phone } = auth.user || customerForm.getFieldsValue(['name', 'phone'])
    if (!name || !phone) {
      message.error('نام و شماره تماس را وارد کنید')
      return
    }
    setSubmitting(true)
    try {
      // Create reservation for each selected table
      for (const tableId of finalTableIds) {
        const reservationData = {
          persianDate: moment(date).format('jYYYY/jMM/jDD'), // تبدیل به فرمت شمسی
          time,
          endTime,
          partySize: Math.ceil(partySize / finalTableIds.length), // Distribute party size
          tableId,
          customerName: name,
          customerPhone: phone,
          notes: notes || undefined
        }
        await apiPost(API_ENDPOINTS.RESERVATIONS, reservationData)
      }
      message.success(`رزرو ${finalTableIds.length} میز با موفقیت ثبت شد`)
      setNotes("")
      setSelectedTableId(undefined)
      setSelectedTableIds([])
      // Refresh availability after successful reservation
      checkAvailability()
    } catch (e: any) {
      message.error(e?.message || 'خطا در ثبت رزرو')
      console.error('Reservation error:', e)
    } finally {
      setSubmitting(false)
    }
  }

  const allTablesById = useMemo(() => {
    const map = new Map<string, Table>()
    const list = Array.isArray(tables) ? tables : []
    list.forEach(t => map.set(t.id, t))
    return map
  }, [tables])

  if (!mounted) {
    return (
      <main>
        <Card title="رزرو میز">
          <div className="space-y-4">
            <div className="h-64 bg-gray-50 rounded animate-pulse" />
          </div>
        </Card>
      </main>
    )
  }

  return (
    <main>
      <Card title="رزرو میز">
        <div className="space-y-4">
          {/* Date and Party Size Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">تاریخ</label>
              <ACalendar
                language="fa"
                value={date}
                onChange={(d) => d && setDate(d)}
                className="w-full"
                placeholder="انتخاب تاریخ"
                minDate={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">تعداد نفرات</label>
              <Select
                value={partySize}
                onChange={setPartySize}
                className="w-full"
                options={[
                  { value: 1, label: '1 نفر' },
                  { value: 2, label: '2 نفر' },
                  { value: 3, label: '3 نفر' },
                  { value: 4, label: '4 نفر' },
                  { value: 5, label: '5 نفر' },
                  { value: 6, label: '6 نفر' },
                  { value: 8, label: '8 نفر' },
                  { value: 10, label: '10 نفر' },
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">ساعت شروع</label>
              <Select
                value={time}
                onChange={(v) => setTime(v)}
                placeholder="انتخاب ساعت شروع"
                className="w-full"
                options={Array.from({ length: (23 - 10 + 1) * 2 }).map((_, idx) => {
                  const h = 10 + Math.floor(idx / 2)
                  const m = idx % 2 === 0 ? '00' : '30'
                  const label = `${h.toString().padStart(2, '0')}:${m}`
                  return { value: label, label }
                })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">ساعت پایان</label>
              <Select
                value={endTime}
                onChange={(v) => setEndTime(v)}
                placeholder="انتخاب ساعت پایان"
                className="w-full"
                options={Array.from({ length: (23 - 10 + 1) * 2 }).map((_, idx) => {
                  const h = 10 + Math.floor(idx / 2)
                  const m = idx % 2 === 0 ? '00' : '30'
                  const label = `${h.toString().padStart(2, '0')}:${m}`
                  return { value: label, label }
                })}
              />
            </div>
          </div>

          {/* Auth reminder if needed */}
          <div>
            {needsAuth && !auth.user && (
              <Alert 
                type="warning" 
                showIcon 
                message="برای بررسی دسترسی میزها لطفاً وارد شوید یا ثبت‌نام کنید"
                action={
                  <Space>
                    <Link href="/auth/login"><Button size="small" type="primary">ورود</Button></Link>
                    <Link href="/auth/register"><Button size="small">ثبت‌نام</Button></Link>
                  </Space>
                }
                style={{ marginBottom: 12 }}
              />
            )}
            <div className="flex items-end gap-2">
              <Button type="primary" onClick={checkAvailability} disabled={!date || !time || !endTime || !partySize} loading={checking}>
                بررسی میزهای در دسترس
              </Button>
              <div className="text-sm text-gray-500">
                {selectedTableIds.length > 0 && `${selectedTableIds.length} میز انتخاب شده`}
              </div>
            </div>
            <div className="mt-4">
              <Spin spinning={checking}>
                {mounted ? (
                  (() => {
                    if (!tables?.length) {
                      return (
                        <Empty description="هیچ میزی ثبت نشده است" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                      )
                    }
                    if (!time) {
                      return (
                        <Empty description="لطفاً ساعت را انتخاب کنید" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                      )
                    }
                    if (availableTableIds.length === 0) {
                      return (
                        <Empty description="هیچ میزی برای این تاریخ/ساعت موجود نیست" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                      )
                    }
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {tables
                          .filter(t => availableTableIds.includes(t.id))
                          .map(t => {
                            const isSelected = selectedTableIds.includes(t.id) || selectedTableId === t.id
                            return (
                              <Card
                                key={t.id}
                                size="small"
                                className={`cursor-pointer ${isSelected ? 'border-blue-500 shadow-md bg-blue-50' : 'hover:border-gray-400'}`}
                                onClick={() => {
                                  if (selectedTableIds.includes(t.id)) {
                                    setSelectedTableIds(prev => prev.filter(id => id !== t.id))
                                  } else {
                                    setSelectedTableIds(prev => [...prev, t.id])
                                  }
                                  // Keep single selection as backup
                                  setSelectedTableId(t.id)
                                }}
                              >
                                <div className="flex flex-col gap-1">
                                  <div className="font-semibold flex items-center justify-between">
                                    <span>میز {t.number}</span>
                                    {isSelected && <span className="text-blue-600 text-xs">✓</span>}
                                  </div>
                                  <div className="text-sm text-gray-500">ظرفیت: {t.capacity} نفر</div>
                                  {t.location && (
                                    <div className="text-xs text-gray-400">محل: {t.location}</div>
                                  )}
                                </div>
                              </Card>
                            )
                          })}
                      </div>
                    )
                  })()
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 bg-gray-50 rounded animate-pulse" />
                    <div className="h-20 bg-gray-50 rounded animate-pulse" />
                  </div>
                )}
              </Spin>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-2">توضیحات</label>
            <Input.TextArea 
              value={notes} 
              onChange={e => setNotes(e.target.value)} 
              rows={4}
              placeholder="توضیحات اضافی درباره رزرو (اختیاری)"
              style={{ 
                color: notes ? '#333' : '#888'
              }}
            />
          </div>

          {/* Contact fields for guests */}
          {!auth.user && (
            <Form form={customerForm} layout="vertical" className="mt-2">
              <Form.Item name="name" label="نام" rules={[{ required: true, message: 'نام را وارد کنید' }]}>
                <Input placeholder="نام شما" />
              </Form.Item>
              <Form.Item name="phone" label="شماره تماس" rules={[{ required: true, message: 'شماره تماس را وارد کنید' }]}>
                <Input placeholder="09123456789 یا email@example.com" />
              </Form.Item>
            </Form>
          )}

          <div className="flex gap-2">
            <Button type="primary" onClick={reserve} loading={submitting} disabled={!selectedTableIds.length && !selectedTableId || !time || !endTime}>
              تایید و ثبت رزرو
            </Button>
          </div>
        </div>
      </Card>
    </main>
  )
}
