import moment, { Moment } from 'moment-jalaali';
import 'moment/locale/ar';
import { CalendarLanguage, LocaleData, CalendarDay } from './calendar-types';
import { faLocale } from './locales/fa';
import { enLocale } from './locales/en';
import { arLocale } from './locales/ar';

// Initialize moment-jalaali
moment.loadPersian({ dialect: 'persian-modern' });
moment.locale('fa');

// Get locale data based on language
export const getLocaleData = (language: CalendarLanguage): LocaleData => {
  switch (language) {
    case 'fa':
      return faLocale;
    case 'en':
      return enLocale;
    case 'ar':
      return arLocale;
    default:
      return faLocale;
  }
};

// Convert digits to localized format
export const convertDigits = (str: string, digits: string[]): string => {
  if (!str) return '';
  
  return str.replace(/[0-9]/g, (match) => {
    const index = parseInt(match, 10);
    return digits[index] || match;
  });
};

// Convert Persian digits to English digits in a string (defensive utility)
export const toEnglishDigits = (str: string): string => {
  if (!str) return '';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  return str.replace(/[۰-۹]/g, (d) => englishDigits[persianDigits.indexOf(d)]);
};

// Normalize a year-like value to a safe number based on language
export const normalizeYearNumber = (y: any, language: CalendarLanguage = 'fa'): number => {
  if (typeof y === 'number' && !isNaN(y)) return y;
  const s = toEnglishDigits(String(y)).replace(/[^0-9]/g, '');
  const n = parseInt(s, 10);
  if (!isNaN(n)) return n;
  // Fallback to "now" for the target calendar to avoid weird values
  return language === 'fa' ? moment().jYear() : moment().year();
};

// Create moment object based on language
export const createMoment = (date?: string, language: CalendarLanguage = 'fa'): Moment => {
  let momentInstance: Moment;
  
  if (date) {
    momentInstance = moment(date);
  } else {
    momentInstance = moment();
  }
  
  // Ensure Persian is loaded for all instances
  if (!moment.fn.jYear) {
    moment.loadPersian({ dialect: 'persian-modern' });
  }
  
  // Set locale for moment
  switch (language) {
    case 'fa':
      momentInstance.locale('fa');
      break;
    case 'en':
      momentInstance.locale('en');
      break;
    case 'ar':
      momentInstance.locale('ar');
      break;
  }
  
  return momentInstance;
};

// Format date for display
export const formatDateDisplay = (
  date: any, 
  language: CalendarLanguage = 'fa'
): string => {
  if (!date || !date.isValid()) return '';

  const locale = getLocaleData(language);

  try {
    let day: number, month: number, year: number, monthName: string;

    switch (language) {
      case 'fa': {
        // Use j-cal tokens defensively to avoid any plugin/method mismatch
        day = parseInt(date.format('jD'), 10);
        // jM is 1-12; convert to 0-based index for month names
        month = Math.max(0, Math.min(11, parseInt(date.format('jM'), 10) - 1));
        year = parseInt(date.format('jYYYY'), 10);
        // Defensive: If year is out of range, fallback to now
        if (year < 1200 || year > 2000) {
          year = moment().jYear();
        }
        monthName = locale.months[month];
        return `${convertDigits(String(day), locale.digits)} ${monthName} ${convertDigits(String(year), locale.digits)}`;
      }
      case 'en':
        day = date.date();
        month = date.month();
        year = date.year();
        monthName = locale.months[month];
        return `${monthName} ${day}, ${year}`;

      case 'ar':
        // For Arabic, we'll use Hijri calendar
        // This is a simplified version - you may want to use a proper Hijri library
        day = date.date();
        month = date.month();
        year = date.year();
        monthName = locale.months[month % 12];
        return `${convertDigits(day.toString(), locale.digits)} ${monthName} ${convertDigits(year.toString(), locale.digits)}`;

      default:
        return date.format('YYYY/MM/DD');
    }
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

// Generate calendar days for a month
export const generateCalendarDays = (
  currentDate: any, 
  selectedDate: any | null, 
  language: CalendarLanguage = 'fa'
): CalendarDay[] => {
  const days: CalendarDay[] = [];
  let startOfMonth: any, firstDayOfWeek: number, startDate: any;
  
  switch (language) {
    case 'fa':
      startOfMonth = currentDate.clone().startOf('jMonth');
      firstDayOfWeek = startOfMonth.day();
      startDate = startOfMonth.clone().subtract(firstDayOfWeek, 'days');
      break;
      
    case 'en':
      startOfMonth = currentDate.clone().startOf('month');
      firstDayOfWeek = startOfMonth.day();
      startDate = startOfMonth.clone().subtract(firstDayOfWeek, 'days');
      break;
      
    case 'ar':
      // Similar to Gregorian for now - can be enhanced with proper Hijri calendar
      startOfMonth = currentDate.clone().startOf('month');
      firstDayOfWeek = startOfMonth.day();
      startDate = startOfMonth.clone().subtract(firstDayOfWeek, 'days');
      break;
      
    default:
      startOfMonth = currentDate.clone().startOf('jMonth');
      firstDayOfWeek = startOfMonth.day();
      startDate = startOfMonth.clone().subtract(firstDayOfWeek, 'days');
  }
  
  const current = startDate.clone();
  const today = createMoment(undefined, language);
  const locale = getLocaleData(language);
  
  for (let i = 0; i < 42; i++) {
    const isCurrentMonth = language === 'fa' 
      ? current.jMonth() === currentDate.jMonth()
      : current.month() === currentDate.month();
      
    const isToday = language === 'fa'
      ? (current.jYear() === today.jYear() && 
         current.jMonth() === today.jMonth() && 
         current.jDate() === today.jDate())
      : current.isSame(today, 'day');
      
    const isSelected = selectedDate && current.isSame(selectedDate, 'day');
    
    const displayText = language === 'fa' 
      ? convertDigits(current.jDate().toString(), locale.digits)
      : convertDigits(current.date().toString(), locale.digits);
    
    days.push({
      date: current.clone(),
      isCurrentMonth,
      isToday,
      isSelected,
      isDisabled: false,
      displayText
    });
    
    current.add(1, 'day');
  }
  
  return days;
};

// Generate years for year selector
export const generateYears = (
  currentDate: any, 
  yearPage: number, 
  language: CalendarLanguage = 'fa'
): number[] => {
  // Get current year in the target calendar and normalize defensively
  const currentYearRaw = language === 'fa' 
    ? currentDate?.jYear?.() 
    : currentDate?.year?.();
  let currentYear = normalizeYearNumber(currentYearRaw, language);

  // Guard against improbable values (e.g., 3-digit years) for Persian calendar
  if (language === 'fa' && (currentYear < 1200 || currentYear > 2000)) {
    currentYear = moment().jYear();
  }

  const baseYear = Math.floor(currentYear / 20) * 20;
  const startYear = baseYear + (yearPage * 20);
  const years: number[] = [];
  
  for (let i = 0; i < 20; i++) {
    years.push(startYear + i);
  }
  
  return years;
};

// Navigation functions
export const navigateMonth = (
  currentDate: any, 
  direction: 'prev' | 'next', 
  language: CalendarLanguage = 'fa'
) => {
  const unit = language === 'fa' ? 'jMonth' : 'month';
  const amount = direction === 'next' ? 1 : -1;
  return currentDate.clone().add(amount, unit);
};

export const navigateYear = (
  currentDate: any, 
  direction: 'prev' | 'next', 
  language: CalendarLanguage = 'fa'
) => {
  const unit = language === 'fa' ? 'jYear' : 'year';
  const amount = direction === 'next' ? 1 : -1;
  return currentDate.clone().add(amount, unit);
};

// Set month
export const setMonth = (
  currentDate: any, 
  monthIndex: number, 
  language: CalendarLanguage = 'fa'
) => {
  if (language === 'fa') {
    return currentDate.clone().jMonth(monthIndex);
  } else {
    return currentDate.clone().month(monthIndex);
  }
};

// Set year
export const setYear = (
  currentDate: any, 
  year: number, 
  language: CalendarLanguage = 'fa'
) => {
  if (language === 'fa') {
    return currentDate.clone().jYear(year);
  } else {
    return currentDate.clone().year(year);
  }
};

// Validate date
export const isValidDate = (date: any): boolean => {
  return date && typeof date.isValid === 'function' && date.isValid();
};

// Convert date to ISO format for storage
export const toISOFormat = (date: any): string => {
  if (!isValidDate(date)) return '';
  return date.format('YYYY-MM-DD');
};

// Parse date from various formats
const DEBUG = !!process.env.NEXT_PUBLIC_CAL_DEBUG;

export const parseDate = (
  dateStr: string, 
  language: CalendarLanguage = 'fa'
): Moment | null => {
  if (!dateStr || dateStr.trim() === '' || dateStr === 'Invalid date') return null;
  // Normalize digits to English for consistent parsing
  const normalized = toEnglishDigits(dateStr.trim());

  if (DEBUG) console.log('Parsing date:', dateStr, '→', normalized, 'language:', language);

  let parsedDate: Moment;
  
  try {
    // For Persian calendar, first try ISO format (from database)
    if (language === 'fa') {
      // Try ISO format first (YYYY-MM-DD)
      parsedDate = moment(normalized, 'YYYY-MM-DD');
      if (parsedDate.isValid()) {
        if (DEBUG) console.log('Parsed as ISO:', parsedDate.format('jYYYY/jMM/jDD'));
        return parsedDate;
      }
      
      // Try other formats
      const formats = [
        'jYYYY/jMM/jDD',
        'jYYYY-jMM-jDD',
        'YYYY/MM/DD',
        'YYYY-MM-DD'
      ];
      for (const format of formats) {
        parsedDate = moment(normalized, format);
        if (parsedDate.isValid()) {
          if (DEBUG) console.log('Parsed with format', format, ':', parsedDate.format('jYYYY/jMM/jDD'));
          return parsedDate;
        }
      }
    } else {
      // For other languages
      const formats = ['YYYY-MM-DD', 'YYYY/MM/DD', 'MM/DD/YYYY'];
      for (const format of formats) {
        parsedDate = moment(normalized, format);
        if (parsedDate.isValid()) {
          return parsedDate;
        }
      }
    }
    
    // If still not valid, try default parsing
    parsedDate = moment(normalized);
    if (parsedDate.isValid()) {
      if (DEBUG) console.log('Parsed with default:', parsedDate.format('jYYYY/jMM/jDD'));
      return parsedDate;
    }
    
    if (DEBUG) console.warn('Could not parse date:', dateStr);
    return null;
  } catch (error) {
    if (DEBUG) console.error('Error parsing date:', error);
    return null;
  }
};
