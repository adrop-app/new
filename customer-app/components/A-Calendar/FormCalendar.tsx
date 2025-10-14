'use client';
import React from 'react';
import ACalendar from './A-Calendar';

interface Props {
  value?: string;
  onChange?: (val: string) => void;
  language?: 'fa' | 'en' | 'ar';
}

export default function FormCalendar({ value, onChange, language = 'fa' }: Props) {
  return (
    <ACalendar
      language={language}
      value={value}
      onChange={onChange}
      showAsInput
      className="w-full"
    />
  );
}
