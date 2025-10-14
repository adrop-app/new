// components/ai/MultilingualManager.tsx - مدیریت سیستم چندزبانه

'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Badge } from '../ui/badge'
import { Textarea } from '../ui/textarea'
import { Separator } from '../ui/separator'
import { Progress } from '../ui/progress'
import { 
  Search, 
  TrendingUp, 
  BarChart3, 
  Users,
  Send,
  Star,
  MessageCircle,
  Heart
} from '../ui/icons'

interface Language {
  code: string
  name: string
  direction: 'ltr' | 'rtl'
  flag: string
}

interface TranslationResult {
  originalText: string
  translatedText: string
  confidence: number
  fromLanguage: string
  toLanguage: string
  detectedLanguage?: string
}

interface LanguageDetection {
  language: string
  confidence: number
  alternativeLanguages: Array<{
    language: string
    confidence: number
  }>
}

interface MultilingualManagerProps {
  tenantId: string
  userId: string
}

const MultilingualManager: React.FC<MultilingualManagerProps> = ({ tenantId, userId }) => {
  const [activeTab, setActiveTab] = useState<'translate' | 'detect' | 'batch' | 'stats'>('translate')
  const [loading, setLoading] = useState(false)
  const [supportedLanguages, setSupportedLanguages] = useState<Language[]>([])
  
  // Translation states
  const [inputText, setInputText] = useState('')
  const [fromLanguage, setFromLanguage] = useState('auto')
  const [toLanguage, setToLanguage] = useState('fa')
  const [translationResult, setTranslationResult] = useState<TranslationResult | null>(null)
  
  // Detection states
  const [detectionText, setDetectionText] = useState('')
  const [detectionResult, setDetectionResult] = useState<LanguageDetection | null>(null)
  
  // Batch translation states
  const [batchTexts, setBatchTexts] = useState('')
  const [targetLanguages, setTargetLanguages] = useState<string[]>(['fa', 'en'])
  const [batchResults, setBatchResults] = useState<any[]>([])
  
  // Stats
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    loadSupportedLanguages()
    loadStats()
  }, [])

  const loadSupportedLanguages = async () => {
    try {
      const response = await fetch('/api/ai/multilingual?action=languages')
      const data = await response.json()
      
      if (data.success) {
        setSupportedLanguages(data.data.languages)
      }
    } catch (error) {
      console.error('Error loading languages:', error)
    }
  }

  const loadStats = async () => {
    try {
      const response = await fetch(`/api/ai/multilingual?action=stats&tenantId=${tenantId}`)
      const data = await response.json()
      
      if (data.success) {
        setStats(data.data)
      }
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const handleTranslate = async () => {
    if (!inputText.trim()) return

    setLoading(true)
    try {
      const action = fromLanguage === 'auto' ? 'auto-translate' : 'translate'
      const payload = fromLanguage === 'auto' 
        ? { action, text: inputText, toLanguage }
        : { action, text: inputText, fromLanguage, toLanguage }

      const response = await fetch('/api/ai/multilingual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      
      if (data.success) {
        setTranslationResult(data.data)
      }
    } catch (error) {
      console.error('Translation error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDetectLanguage = async () => {
    if (!detectionText.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/ai/multilingual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'detect',
          text: detectionText
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setDetectionResult(data.data.detection)
      }
    } catch (error) {
      console.error('Detection error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBatchTranslate = async () => {
    if (!batchTexts.trim() || targetLanguages.length === 0) return

    setLoading(true)
    try {
      const texts = batchTexts.split('\n').filter(t => t.trim()).map(text => ({ text: text.trim() }))
      
      const response = await fetch('/api/ai/multilingual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'batch-translate',
          texts,
          targetLanguages
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setBatchResults(data.data.results)
      }
    } catch (error) {
      console.error('Batch translation error:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleTargetLanguage = (langCode: string) => {
    setTargetLanguages(prev => 
      prev.includes(langCode) 
        ? prev.filter(l => l !== langCode)
        : [...prev, langCode]
    )
  }

  const getLanguageName = (code: string) => {
    return supportedLanguages.find(l => l.code === code)?.name || code
  }

  const getLanguageFlag = (code: string) => {
    return supportedLanguages.find(l => l.code === code)?.flag || '🌐'
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            سیستم مدیریت چندزبانه AI
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Navigation Tabs */}
          <div className="flex space-x-4 mb-6 border-b">
            {[
              { key: 'translate', label: 'ترجمه', icon: MessageCircle },
              { key: 'detect', label: 'تشخیص زبان', icon: Search },
              { key: 'batch', label: 'ترجمه دسته‌ای', icon: Users },
              { key: 'stats', label: 'آمار', icon: BarChart3 }
            ].map(tab => (
              <Button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                variant={activeTab === tab.key ? 'default' : 'secondary'}
                className="flex items-center gap-2"
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Translation Tab */}
          {activeTab === 'translate' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Language Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2">زبان مبدأ</label>
                  <select 
                    value={fromLanguage}
                    onChange={(e) => setFromLanguage(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="auto">تشخیص خودکار</option>
                    {supportedLanguages.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">زبان مقصد</label>
                  <select 
                    value={toLanguage}
                    onChange={(e) => setToLanguage(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    {supportedLanguages.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Input Text */}
              <div>
                <label className="block text-sm font-medium mb-2">متن ورودی</label>
                <Textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="متن خود را برای ترجمه وارد کنید..."
                  rows={4}
                  className="w-full"
                />
              </div>

              {/* Translate Button */}
              <Button 
                onClick={handleTranslate} 
                disabled={loading || !inputText.trim()}
                className="w-full"
              >
                <Send className="w-4 h-4 mr-2" />
                {loading ? 'در حال ترجمه...' : 'ترجمه کنید'}
              </Button>

              {/* Translation Result */}
              {translationResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">نتیجه ترجمه</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">
                          متن اصلی ({getLanguageName(translationResult.fromLanguage)})
                        </h4>
                        <div className="p-3 bg-gray-50 rounded border">
                          {translationResult.originalText}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2">
                          ترجمه ({getLanguageName(translationResult.toLanguage)})
                        </h4>
                        <div className="p-3 bg-blue-50 rounded border">
                          {translationResult.translatedText}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <Badge variant="secondary">
                        اعتماد: {Math.round(translationResult.confidence * 100)}%
                      </Badge>
                      {translationResult.detectedLanguage && (
                        <Badge variant="secondary">
                          زبان تشخیص داده شده: {getLanguageFlag(translationResult.detectedLanguage)} {getLanguageName(translationResult.detectedLanguage)}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Language Detection Tab */}
          {activeTab === 'detect' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">متن برای تشخیص زبان</label>
                <Textarea
                  value={detectionText}
                  onChange={(e) => setDetectionText(e.target.value)}
                  placeholder="متن خود را برای تشخیص زبان وارد کنید..."
                  rows={4}
                  className="w-full"
                />
              </div>

              <Button 
                onClick={handleDetectLanguage} 
                disabled={loading || !detectionText.trim()}
                className="w-full"
              >
                <Search className="w-4 h-4 mr-2" />
                {loading ? 'در حال تشخیص...' : 'تشخیص زبان'}
              </Button>

              {detectionResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">نتیجه تشخیص زبان</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="text-2xl">
                        {getLanguageFlag(detectionResult.language)}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">
                          {getLanguageName(detectionResult.language)}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={detectionResult.confidence * 100} 
                            className="w-32" 
                          />
                          <span className="text-sm text-gray-600">
                            {Math.round(detectionResult.confidence * 100)}% اعتماد
                          </span>
                        </div>
                      </div>
                    </div>

                    {detectionResult.alternativeLanguages.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">زبان‌های احتمالی دیگر:</h4>
                        <div className="space-y-2">
                          {detectionResult.alternativeLanguages.map((alt, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex items-center gap-2">
                                <span>{getLanguageFlag(alt.language)}</span>
                                <span>{getLanguageName(alt.language)}</span>
                              </div>
                              <Badge variant="secondary">
                                {Math.round(alt.confidence * 100)}%
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Batch Translation Tab */}
          {activeTab === 'batch' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">متون برای ترجمه (هر خط یک متن)</label>
                <Textarea
                  value={batchTexts}
                  onChange={(e) => setBatchTexts(e.target.value)}
                  placeholder="هر متن را در یک خط جداگانه وارد کنید..."
                  rows={6}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">زبان‌های هدف</label>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {supportedLanguages.map(lang => (
                    <Button
                      key={lang.code}
                      onClick={() => toggleTargetLanguage(lang.code)}
                      variant={targetLanguages.includes(lang.code) ? 'default' : 'secondary'}
                      className="text-xs p-2"
                    >
                      <span className="mr-1">{lang.flag}</span>
                      {lang.name}
                    </Button>
                  ))}
                </div>
              </div>

              <Button 
                onClick={handleBatchTranslate} 
                disabled={loading || !batchTexts.trim() || targetLanguages.length === 0}
                className="w-full"
              >
                <Users className="w-4 h-4 mr-2" />
                {loading ? 'در حال ترجمه...' : `ترجمه دسته‌ای به ${targetLanguages.length} زبان`}
              </Button>

              {batchResults.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">نتایج ترجمه دسته‌ای</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {batchResults.map((result, index) => (
                        <div key={index} className="border rounded p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">
                              ترجمه به {getLanguageFlag(result.targetLanguage)} {getLanguageName(result.targetLanguage)}
                            </span>
                            <Badge variant={result.success ? 'success' : 'destructive'}>
                              {result.success ? 'موفق' : 'ناموفق'}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-gray-600 mb-1">
                            اصل: {result.originalText}
                          </div>
                          
                          {result.success ? (
                            <div className="text-sm">
                              ترجمه: {result.translation.translatedText}
                            </div>
                          ) : (
                            <div className="text-sm text-red-600">
                              خطا: {result.error}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              {stats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">کل ترجمه‌ها</p>
                          <p className="text-2xl font-bold">{stats.totalTranslations}</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">زبان‌های پشتیبانی</p>
                          <p className="text-2xl font-bold">{stats.supportedLanguages}</p>
                        </div>
                        <MessageCircle className="w-8 h-8 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">حافظه کش</p>
                          <p className="text-2xl font-bold">{stats.cacheSize}</p>
                        </div>
                        <BarChart3 className="w-8 h-8 text-purple-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">زبان‌های فعال</p>
                          <p className="text-2xl font-bold">{stats.translationsByLanguage?.length || 0}</p>
                        </div>
                        <Heart className="w-8 h-8 text-red-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">در حال بارگیری آمار...</p>
                </div>
              )}

              <Button onClick={loadStats} className="w-full">
                <TrendingUp className="w-4 h-4 mr-2" />
                به‌روزرسانی آمار
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Supported Languages */}
      <Card>
        <CardHeader>
          <CardTitle>زبان‌های پشتیبانی شده</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {supportedLanguages.map(lang => (
              <div key={lang.code} className="flex items-center gap-2 p-2 border rounded">
                <span className="text-xl">{lang.flag}</span>
                <div>
                  <div className="font-medium">{lang.name}</div>
                  <div className="text-xs text-gray-500">{lang.code}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MultilingualManager