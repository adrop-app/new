import { Moment } from 'moment-jalaali';

export type CalendarLanguage = 'fa' | 'en' | 'ar';

export type CalendarType = 'solar' | 'gregorian' | 'lunar';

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
  currentDate: Moment; // moment object
  selectedDate: Moment | null;
  showCalendar: boolean;
  showMonthSelector: boolean;
  showYearSelector: boolean;
  yearPage: number;
}

export interface MonthInfo {
  name: string;
  index: number;
  days: number;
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

export interface YearGridConfig {
  columns: number;
  rows: number;
  itemsPerPage: number;
}

export interface MonthGridConfig {
  columns: number;
  rows: number;
}

export const MONTH_GRID: MonthGridConfig = {
  columns: 3,
  rows: 4
};

export const YEAR_GRID: YearGridConfig = {
  columns: 4,
  rows: 5,
  itemsPerPage: 20
};
