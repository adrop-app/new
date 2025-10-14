"use client"

import React from 'react'

export default function SearchBar() {
  return (
    <div className="w-full">
      <input
        type="search"
        placeholder="جستجوی غذا، دسته یا رستوران..."
        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
      />
    </div>
  )
}
