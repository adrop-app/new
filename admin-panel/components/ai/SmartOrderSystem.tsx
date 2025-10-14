'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Badge } from '../ui/badge'
import { Textarea } from '../ui/textarea'
import { Separator } from '../ui/separator'
import { 
  ShoppingCart, 
  MessageCircle, 
  Trash2, 
  Plus, 
  Minus, 
  Star,
  Search,
  ThumbsUp,
  Send,
  Heart,
  BarChart3,
  TrendingUp
} from '../ui/icons'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  specialInstructions?: string
  modifiers?: string[]
}

interface SmartOrderProps {
  tenantId: string
  userId: string
  menuItems: any[]
  onOrderComplete?: (order: any) => void
}

export default function SmartOrderSystem({ tenantId, userId, menuItems, onOrderComplete }: SmartOrderProps) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [message, setMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [cartAnalysis, setCartAnalysis] = useState<any>(null)
  const [discounts, setDiscounts] = useState<any[]>([])
  const [sessionId] = useState(`session_${Date.now()}`)

  const userPreferences = {
    allergies: ['گلوتن'],
    dietaryRestrictions: ['گیاهی'],
    budget: 200000,
    calorieTarget: 2000
  }

  // محاسبه جمع کل سبد
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const discountTotal = discounts.reduce((sum, discount) => sum + discount.amount, 0)
  const finalTotal = cartTotal - discountTotal

  // ارسال پیام به سیستم سفارش هوشمند
  const sendSmartOrderMessage = async () => {
    if (!message.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/ai/smart-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          currentCart: cart,
          userPreferences,
          sessionId,
          language: 'fa'
        })
      })

      const result = await response.json()
      
      if (result.success) {
        const data = result.data
        
        // به‌روزرسانی سبد خرید
        if (data.cart) {
          setCart(data.cart)
        }

        // اضافه کردن پیام به تاریخچه چت
        setChatHistory(prev => [
          ...prev,
          { type: 'user', message },
          { 
            type: 'assistant', 
            message: data.message,
            intent: data.intent,
            suggestions: data.suggestions,
            actions: data.actions
          }
        ])

        // به‌روزرسانی پیشنهادات
        if (data.suggestions) {
          setSuggestions(data.suggestions)
        }

        setMessage('')
      }
    } catch (error) {
      console.error('Smart order error:', error)
    }
    setLoading(false)
  }

  // تحلیل سبد خرید
  const analyzeCart = async () => {
    if (cart.length === 0) return

    try {
      const response = await fetch('/api/ai/smart-cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyze',
          cart,
          userPreferences,
          sessionId
        })
      })

      const result = await response.json()
      if (result.success) {
        setCartAnalysis(result.data)
      }
    } catch (error) {
      console.error('Cart analysis error:', error)
    }
  }

  // اعمال تخفیف‌ها
  const applyDiscounts = async () => {
    try {
      const response = await fetch('/api/ai/smart-cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'apply_discounts',
          cart,
          sessionId
        })
      })

      const result = await response.json()
      if (result.success) {
        setDiscounts(result.data.discounts)
      }
    } catch (error) {
      console.error('Discount application error:', error)
    }
  }

  // تغییر مقدار آیتم در سبد
  const updateItemQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(prev => prev.filter(item => item.id !== itemId))
    } else {
      setCart(prev => prev.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ))
    }
  }

  // اضافه کردن آیتم پیشنهادی به سبد
  const addSuggestedItem = (suggestedItem: any) => {
    const existingIndex = cart.findIndex(item => item.id === suggestedItem.id)
    
    if (existingIndex >= 0) {
      updateItemQuantity(suggestedItem.id, cart[existingIndex].quantity + 1)
    } else {
      setCart(prev => [...prev, {
        id: suggestedItem.id,
        name: suggestedItem.name,
        price: suggestedItem.price,
        quantity: 1
      }])
    }
  }

  // تحلیل خودکار سبد هنگام تغییر
  useEffect(() => {
    if (cart.length > 0) {
      analyzeCart()
      applyDiscounts()
    } else {
      setCartAnalysis(null)
      setDiscounts([])
    }
  }, [cart])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* چت هوشمند سفارش */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            دستیار هوشمند سفارش
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* تاریخچه چت */}
          <div className="h-64 overflow-y-auto border rounded-lg p-3 space-y-3">
            {chatHistory.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>سلام! چه غذایی می‌خواهید سفارش دهید؟</p>
                <p className="text-sm">می‌توانید بگویید: "یک پیتزا پپرونی می‌خوام" یا "پیشنهاد ارزان بده"</p>
              </div>
            ) : (
              chatHistory.map((msg, index) => (
                <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${
                    msg.type === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    <p className="text-sm">{msg.message}</p>
                    {msg.intent && (
                      <Badge className="mt-2 text-xs">{msg.intent}</Badge>
                    )}
                    {msg.actions && (
                      <div className="flex gap-1 mt-2">
                        {msg.actions.slice(0, 3).map((action: string, i: number) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {action}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* ورودی پیام */}
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="مثال: یک پیتزا مارگاریتا می‌خوام"
              onKeyPress={(e) => e.key === 'Enter' && sendSmartOrderMessage()}
              disabled={loading}
            />
            <Button onClick={sendSmartOrderMessage} disabled={loading || !message.trim()}>
              {loading ? 'در حال پردازش...' : 'ارسال'}
            </Button>
          </div>

          {/* پیشنهادات */}
          {suggestions.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Search className="w-4 h-4" />
                پیشنهادات ما
              </h4>
              {suggestions.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.price.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <Button size="sm" onClick={() => addSuggestedItem(item)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* سبد خرید و تحلیل */}
      <div className="space-y-4">
        {/* سبد خرید */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                سبد خرید ({cart.length} آیتم)
              </div>
              {cart.length > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCart([])}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>سبد خرید شما خالی است</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        {item.price.toLocaleString('fa-IR')} تومان × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <Separator />

                {/* تخفیف‌ها */}
                {discounts.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2 text-green-600">
                      <Heart className="w-4 h-4" />
                      تخفیف‌های اعمال شده
                    </h4>
                    {discounts.map((discount, index) => (
                      <div key={index} className="flex justify-between text-sm text-green-600">
                        <span>{discount.title}</span>
                        <span>-{discount.amount.toLocaleString('fa-IR')} تومان</span>
                      </div>
                    ))}
                    <Separator />
                  </div>
                )}

                {/* جمع کل */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>جمع اولیه:</span>
                    <span>{cartTotal.toLocaleString('fa-IR')} تومان</span>
                  </div>
                  {discountTotal > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>تخفیف:</span>
                      <span>-{discountTotal.toLocaleString('fa-IR')} تومان</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg">
                    <span>مجموع نهایی:</span>
                    <span>{finalTotal.toLocaleString('fa-IR')} تومان</span>
                  </div>
                </div>

                <Button className="w-full mt-4" size="lg">
                  تکمیل سفارش
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* تحلیل سبد خرید */}
        {cartAnalysis && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                تحلیل هوشمند سبد
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* آمار کلی */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded">
                  <div className="text-2xl font-bold text-blue-600">
                    {cartAnalysis.analysis?.totalItems || 0}
                  </div>
                  <div className="text-sm text-blue-600">تعداد آیتم</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded">
                  <div className="text-2xl font-bold text-green-600">
                    {cartAnalysis.analysis?.diversity || 0}
                  </div>
                  <div className="text-sm text-green-600">تنوع غذا</div>
                </div>
              </div>

              {/* هشدارها */}
              {cartAnalysis.recommendations?.warnings?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2 text-orange-600">
                    <Star className="w-4 h-4" />
                    هشدارها
                  </h4>
                  {cartAnalysis.recommendations.warnings.map((warning: string, index: number) => (
                    <div key={index} className="text-sm text-orange-600 bg-orange-50 p-2 rounded">
                      {warning}
                    </div>
                  ))}
                </div>
              )}

              {/* پیشنهادات */}
              {cartAnalysis.recommendations?.suggestions?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2 text-blue-600">
                    <ThumbsUp className="w-4 h-4" />
                    پیشنهادات بهینه‌سازی
                  </h4>
                  {cartAnalysis.recommendations.suggestions.map((suggestion: string, index: number) => (
                    <div key={index} className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
                      {suggestion}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}