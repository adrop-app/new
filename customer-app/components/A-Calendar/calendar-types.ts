import type { Moment } from 'moment';

export type CalendarLanguage = 'fa' | 'en' | 'ar';

export interface CalendarProps {
  language: CalendarLanguage;
  value?: any; // accept string | Moment | Date
  onChange?: (date: string) => void;
  placeholder?: string;
  showAsInput?: boolean;
  className?: string;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
  direction?: 'rtl' | 'ltr';
}

export interface CalendarState {
  currentDate: any; // moment-jalaali object
  selectedDate: any | null;
  showCalendar: boolean;
  showMonthSelector: boolean;
  showYearSelector: boolean;
  yearPage: number;
}

export interface LocaleData {
  months: string[];
  weekDays: string[];
  weekDaysShort: string[];
  direction: 'rtl' | 'ltr';
  digits: string[];
  formatPattern: string;
}

export interface CalendarDay {
  date: any; // moment object
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  displayText: string;
}
