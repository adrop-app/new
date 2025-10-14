"use client"

import React from 'react'

const cats = ['پیتزا','برگر','سالاد','ساندویچ','کباب','سوخاری','نوشیدنی']

export default function CategoryChips() {
  return (
    <div className="flex gap-2 overflow-x-auto py-1 no-scrollbar">
      {cats.map(c => (
        <button key={c} className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm hover:border-primary hover:text-primary">
          {c}
        </button>
      ))}
    </div>
  )
}
