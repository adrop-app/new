"use client"

import React from 'react'

const promos = [
  { id: 'o1', title: '۳۰٪ تخفیف همبرگر', color: 'bg-rose-500' },
  { id: 'o2', title: 'پیشنهاد پیتزا ۲+۱', color: 'bg-amber-500' },
]

export default function Offers() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {promos.map(p => (
        <div key={p.id} className={`rounded-xl ${p.color} text-white p-4 shadow-card`}>
          <div className="text-sm font-bold">{p.title}</div>
          <div className="text-white/90 text-xs mt-1">امروز از دست نده!</div>
        </div>
      ))}
    </div>
  )
}
