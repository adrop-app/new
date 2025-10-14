// components/ui/separator.tsx
import React from 'react'

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export const Separator: React.FC<SeparatorProps> = ({ 
  orientation = 'horizontal',
  className = ''
}) => {
  const baseStyles = orientation === 'horizontal' 
    ? 'border-t border-gray-200 w-full'
    : 'border-l border-gray-200 h-full'
  
  return (
    <div className={`${baseStyles} ${className}`} />
  )
}