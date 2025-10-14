// components/ui/textarea.tsx
import React from 'react'

interface TextareaProps {
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  name?: string
  id?: string
  rows?: number
}

export const Textarea: React.FC<TextareaProps> = ({ 
  value, 
  onChange, 
  placeholder,
  disabled = false,
  className = '',
  name,
  id,
  rows = 3
}) => {
  const baseStyles = 'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 resize-vertical'
  const disabledStyles = disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
  
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      name={name}
      id={id}
      rows={rows}
      className={`${baseStyles} ${disabledStyles} ${className}`}
    />
  )
}