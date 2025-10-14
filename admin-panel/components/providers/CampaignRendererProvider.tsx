'use client'

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { App, Modal, Alert, Button } from 'antd'

type Campaign = {
  id: string
  name: string
  channel: string // IN_APP | POPUP | others ignored
  content: string
  config?: string | Record<string, any>
  status: string
}

type RendererConfig = {
  type?: 'modal' | 'drawer' | 'banner' | 'interstitial'
  placement?: 'left' | 'right' | 'top' | 'bottom'
  cta?: { label?: string; href?: string }
  caps?: { perUserPerDay?: number }
  triggers?: { onPathIncludes?: string[] }
}

const STORAGE_KEY_PREFIX = 'adrop_campaign_seen_'

const CampaignRendererContext = createContext<{ shownIds: Set<string> }>({ shownIds: new Set() })

export const useCampaignRenderer = () => useContext(CampaignRendererContext)

export default function CampaignRendererProvider({ children }: { children: React.ReactNode }) {
  const { message } = App.useApp()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [ready, setReady] = useState(false)
  const shownRef = useRef<Set<string>>(new Set())

  useEffect(() => {
  const load = async () => {
      try {
        const res = await fetch('/api/marketing/campaigns?limit=50')
        if (!res.ok) throw new Error('failed')
        const list: any[] = await res.json()
    // Only RUNNING and relevant channels
    const filtered = list.filter((c) => c.status === 'RUNNING' && ['IN_APP', 'POPUP'].includes(c.channel))
        setCampaigns(filtered)
      } catch (e) {
        // silent fail to avoid blocking app
      } finally {
        setReady(true)
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (!ready || campaigns.length === 0) return
    const path = typeof window !== 'undefined' ? window.location.pathname : ''

    campaigns.forEach((c) => {
      if (shownRef.current.has(c.id)) return
      const cfg: RendererConfig = normalizeConfig(c.config)

  // require explicit trigger path to avoid unexpected popups everywhere
  const paths = cfg?.triggers?.onPathIncludes || []
  if (!paths.length) return
  const hit = paths.some((s) => path.includes(s))
  if (!hit) return

      // per-user cap check (localStorage daily)
      const perUserPerDay = cfg?.caps?.perUserPerDay ?? 1
      const key = STORAGE_KEY_PREFIX + c.id
      const today = new Date().toISOString().slice(0, 10)
      const val = safeRead(key)
      const { date, count } = (val && JSON.parse(val)) || { date: today, count: 0 }
      const todayCount = date === today ? count : 0
      if (todayCount >= perUserPerDay) return

      // render
      shownRef.current.add(c.id)
      fireEvent(c.id, 'impression')
      renderCampaign(c, cfg, () => {
        // persist count
        const next = { date: today, count: todayCount + 1 }
        safeWrite(key, JSON.stringify(next))
      })
    })
  }, [ready, campaigns])

  const ctxVal = useMemo(() => ({ shownIds: shownRef.current }), [])
  return <CampaignRendererContext.Provider value={ctxVal}>{children}</CampaignRendererContext.Provider>
}

function normalizeConfig(input: Campaign['config']): RendererConfig {
  try {
    if (!input) return {}
    if (typeof input === 'string') return JSON.parse(input)
    return input as RendererConfig
  } catch {
    return {}
  }
}

function safeRead(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}
function safeWrite(key: string, val: string) {
  try { localStorage.setItem(key, val) } catch {}
}

function fireEvent(id: string, type: 'impression' | 'click' | 'dismiss' | 'goal') {
  fetch(`/api/marketing/campaigns/${id}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type })
  }).catch(() => {})
}

function renderCampaign(c: Campaign, cfg: RendererConfig, onDone: () => void) {
  const type = cfg.type || (c.channel === 'POPUP' ? 'modal' : 'banner')

  const close = () => {
    fireEvent(c.id, 'dismiss')
    onDone()
  }
  const onClick = () => {
    fireEvent(c.id, 'click')
    const href = cfg.cta?.href
    if (href) {
      window.open(href, '_blank')
    }
  }

  if (type === 'drawer') {
    const div = document.createElement('div')
    const placement = cfg.placement || 'right'
    div.style.position = 'fixed'
    div.style.top = '0'
    div.style.bottom = '0'
    if (placement === 'left') {
      div.style.left = '0'
    } else {
      div.style.right = '0'
    }
    div.style.width = '360px'
    div.style.background = '#fff'
    div.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)'
    div.style.zIndex = '1000'
    div.style.padding = '16px'

    const closeBtn = document.createElement('button')
    closeBtn.innerText = '×'
    closeBtn.style.position = 'absolute'
    closeBtn.style.top = '8px'
    closeBtn.style.right = '12px'
    closeBtn.style.border = 'none'
    closeBtn.style.background = 'transparent'
    closeBtn.style.fontSize = '18px'
    closeBtn.style.cursor = 'pointer'
    closeBtn.onclick = () => { document.body.removeChild(div); close() }

    const title = document.createElement('div')
    title.style.fontWeight = 'bold'
    title.style.marginBottom = '8px'
    title.innerText = c.name

    const content = document.createElement('div')
    content.style.marginBottom = '12px'
    content.innerText = c.content

    div.appendChild(closeBtn)
    div.appendChild(title)
    div.appendChild(content)

    if (cfg.cta?.label) {
      const btn = document.createElement('button')
      btn.innerText = cfg.cta.label
      btn.style.background = '#1677ff'
      btn.style.color = '#fff'
      btn.style.border = 'none'
      btn.style.borderRadius = '6px'
      btn.style.padding = '8px 12px'
      btn.style.cursor = 'pointer'
      btn.onclick = () => { onClick(); document.body.removeChild(div); onDone() }
      div.appendChild(btn)
    }

    document.body.appendChild(div)
    return
  }

  if (type === 'modal' || type === 'interstitial') {
    Modal.info({
      title: c.name,
      content: (
        <div>
          <div style={{ marginBottom: 12 }}>{c.content}</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            {cfg.cta?.label && (
              <Button type="primary" onClick={onClick}>{cfg.cta.label}</Button>
            )}
            <Button onClick={close}>بستن</Button>
          </div>
        </div>
      ),
      onOk: close,
      okText: 'باشه'
    })
    return
  }

  // banner
  const div = document.createElement('div')
  div.style.position = 'fixed'
  div.style.bottom = '16px'
  div.style.left = '50%'
  div.style.transform = 'translateX(-50%)'
  div.style.zIndex = '1000'
  div.style.maxWidth = '90vw'
  div.style.minWidth = '320px'
  div.style.background = '#fff'
  div.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)'
  div.style.borderRadius = '8px'
  div.style.padding = '12px 16px'

  const closeBtn = document.createElement('button')
  closeBtn.innerText = '×'
  closeBtn.style.position = 'absolute'
  closeBtn.style.top = '6px'
  closeBtn.style.right = '10px'
  closeBtn.style.border = 'none'
  closeBtn.style.background = 'transparent'
  closeBtn.style.fontSize = '18px'
  closeBtn.style.cursor = 'pointer'
  closeBtn.onclick = () => { document.body.removeChild(div); close() }

  const title = document.createElement('div')
  title.style.fontWeight = 'bold'
  title.style.marginBottom = '6px'
  title.innerText = c.name

  const content = document.createElement('div')
  content.style.marginBottom = '8px'
  content.innerText = c.content

  div.appendChild(closeBtn)
  div.appendChild(title)
  div.appendChild(content)

  if (cfg.cta?.label) {
    const btn = document.createElement('button')
    btn.innerText = cfg.cta.label
    btn.style.background = '#1677ff'
    btn.style.color = '#fff'
    btn.style.border = 'none'
    btn.style.borderRadius = '6px'
    btn.style.padding = '8px 12px'
    btn.style.cursor = 'pointer'
    btn.onclick = () => { onClick(); document.body.removeChild(div); onDone() }
    div.appendChild(btn)
  }

  document.body.appendChild(div)
}
