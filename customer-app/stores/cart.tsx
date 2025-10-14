"use client"

import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { MenuItemDTO } from '@/lib/api'

export type CartItem = {
  id: string
  name: string
  price: number
  quantity: number
  image?: string
  menuItem?: MenuItemDTO
  notes?: string
}

type State = { items: CartItem[] }
type Action =
  | { type: 'ADD'; item: Omit<CartItem, 'quantity'>; quantity?: number }
  | { type: 'REMOVE'; id: string }
  | { type: 'INC'; id: string }
  | { type: 'DEC'; id: string }
  | { type: 'CLEAR' }
  | { type: 'SET'; state: State }
  | { type: 'UPDATE_NOTES'; id: string; notes: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET': {
      // Guard: avoid returning a new reference if state is effectively identical
      if (state.items.length === action.state.items.length) {
        let identical = true
        for (let i = 0; i < state.items.length; i++) {
          const a = state.items[i]
          const b = action.state.items[i]
          if (!b || a.id !== b.id || a.quantity !== b.quantity || a.price !== b.price) { identical = false; break }
        }
        if (identical) return state
      }
      return action.state
    }
    case 'ADD': {
      const qty = action.quantity ?? 1
      const existing = state.items.find(i => i.id === action.item.id)
      if (existing) {
        return { items: state.items.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + qty } : i) }
      }
      return { items: [...state.items, { ...action.item, quantity: qty }] }
    }
    case 'REMOVE':
      return { items: state.items.filter(i => i.id !== action.id) }
    case 'INC':
      return { items: state.items.map(i => i.id === action.id ? { ...i, quantity: i.quantity + 1 } : i) }
    case 'DEC':
      return { items: state.items.map(i => i.id === action.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i) }
    case 'UPDATE_NOTES':
      return { items: state.items.map(i => i.id === action.id ? { ...i, notes: action.notes } : i) }
    case 'CLEAR':
      return { items: [] }
    default:
      return state
  }
}

const CartContext = createContext<{
  state: State
  add: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  remove: (id: string) => void
  inc: (id: string) => void
  dec: (id: string) => void
  clear: () => void
  total: number
} | null>(null)

const STORAGE_KEY = 'adrop-cart-v1'

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [] })

  // hydrate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) dispatch({ type: 'SET', state: JSON.parse(raw) })
    } catch {}
  }, [])

  // persist
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
  }, [state])

  const api = useMemo(() => ({
    state,
    add: (item: Omit<CartItem, 'quantity'>, quantity?: number) => dispatch({ type: 'ADD', item, quantity }),
    remove: (id: string) => dispatch({ type: 'REMOVE', id }),
    inc: (id: string) => dispatch({ type: 'INC', id }),
    dec: (id: string) => dispatch({ type: 'DEC', id }),
    clear: () => dispatch({ type: 'CLEAR' }),
    total: state.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  }), [state])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
