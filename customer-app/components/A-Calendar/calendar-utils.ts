import moment from 'moment-jalaali';
import 'moment/locale/ar';
import { CalendarLanguage, LocaleData, CalendarDay } from './calendar-types';
import { faLocale } from './locales/fa';
import { enLocale } from './locales/en';
import { arLocale } from './locales/ar';

moment.loadPersian({ dialect: 'persian-modern' });
moment.locale('fa');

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

export const convertDigits = (str: string, digits: string[]): string => {
  if (!str) return '';
  return str.replace(/[0-9]/g, (match) => {
    const index = parseInt(match, 10);
    return digits[index] || match;
  });
};

export const createMoment = (date?: string, language: CalendarLanguage = 'fa'): any => {
  let momentInstance: any;
  if (date) {
    momentInstance = moment(date);
  } else {
    momentInstance = moment();
  }

  if (!moment.fn.jYear) {
    moment.loadPersian({ dialect: 'persian-modern' });
  }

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

export const formatDateDisplay = (
  date: any,
  language: CalendarLanguage = 'fa'
): string => {
  if (!date || !date.isValid()) return '';
  const locale = getLocaleData(language);
  try {
    let day: number, month: number, year: number, monthName: string;
    switch (language) {
      case 'fa':
        day = date.jDate();
        month = date.jMonth();
        year = date.jYear();
        monthName = locale.months[month];
        return `${convertDigits(day.toString(), locale.digits)} ${monthName} ${convertDigits(year.toString(), locale.digits)}`;
      case 'en':
        day = date.date();
        month = date.month();
        year = date.year();
        monthName = locale.months[month];
        return `${monthName} ${day}, ${year}`;
      case 'ar':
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

export const generateCalendarDays = (
  currentDate: any,
  selectedDate: any | null,
  language: CalendarLanguage = 'fa',
  opts?: { minDate?: string; maxDate?: string }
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

  const min = opts?.minDate ? moment(opts.minDate, 'YYYY-MM-DD') : null;
  const max = opts?.maxDate ? moment(opts.maxDate, 'YYYY-MM-DD') : null;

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

    const isBeforeMin = min ? current.isBefore(min, 'day') : false;
    const isAfterMax = max ? current.isAfter(max, 'day') : false;

    days.push({
      date: current.clone(),
      isCurrentMonth,
      isToday,
      isSelected,
      isDisabled: isBeforeMin || isAfterMax,
      displayText
    });

    current.add(1, 'day');
  }

  return days;
};

export const generateYears = (
  currentDate: any,
  yearPage: number,
  language: CalendarLanguage = 'fa'
): number[] => {
  const currentYear = language === 'fa'
    ? currentDate.jYear()
    : currentDate.year();

  const baseYear = Math.floor(currentYear / 20) * 20;
  const startYear = baseYear + (yearPage * 20);
  const years: number[] = [];

  for (let i = 0; i < 20; i++) {
    years.push(startYear + i);
  }
  return years;
};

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

export const isValidDate = (date: any): boolean => {
  return date && typeof date.isValid === 'function' && date.isValid();
};

export const toISOFormat = (date: any): string => {
  if (!isValidDate(date)) return '';
  return date.format('YYYY-MM-DD');
};

const DEBUG = !!process.env.NEXT_PUBLIC_CAL_DEBUG;

export const parseDate = (
  dateStr: string,
  language: CalendarLanguage = 'fa'
): any | null => {
  if (!dateStr || dateStr.trim() === '' || dateStr === 'Invalid date') return null;
  if (DEBUG) console.log('Parsing date:', dateStr, 'language:', language);
  let parsedDate: any;
  try {
    if (language === 'fa') {
      parsedDate = moment(dateStr, 'YYYY-MM-DD');
      if (parsedDate.isValid()) {
        if (DEBUG) console.log('Parsed as ISO:', parsedDate.format('jYYYY/jMM/jDD'));
        return parsedDate;
      }
      const formats = ['YYYY/MM/DD', 'jYYYY/jMM/jDD', 'YYYY-MM-DD'];
      for (const format of formats) {
        parsedDate = moment(dateStr, format);
        if (parsedDate.isValid()) {
          if (DEBUG) console.log('Parsed with format', format, ':', parsedDate.format('jYYYY/jMM/jDD'));
          return parsedDate;
        }
      }
    } else {
      const formats = ['YYYY-MM-DD', 'YYYY/MM/DD', 'MM/DD/YYYY'];
      for (const format of formats) {
        parsedDate = moment(dateStr, format);
        if (parsedDate.isValid()) {
          return parsedDate;
        }
      }
    }
    parsedDate = moment(dateStr);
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
