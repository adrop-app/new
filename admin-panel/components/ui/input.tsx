// components/ui/input.tsx
import React from 'react'

interface InputProps {
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onKeyPress?: (e: React.KeyboardEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
  disabled?: boolean
  className?: string
  name?: string
  id?: string
}

export const Input: React.FC<InputProps> = ({ 
  value, 
  onChange, 
  onKeyPress,
  placeholder,
  type = 'text',
  disabled = false,
  className = '',
  name,
  id
}) => {
  const baseStyles = 'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500'
  const disabledStyles = disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
  
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      onKeyPress={onKeyPress}
      placeholder={placeholder}
      disabled={disabled}
      name={name}
      id={id}
      className={`${baseStyles} ${disabledStyles} ${className}`}
    />
  )
}