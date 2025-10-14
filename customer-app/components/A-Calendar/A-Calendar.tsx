'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  CalendarProps, 
  CalendarState
} from './calendar-types';
import {
  getLocaleData,
  createMoment,
  formatDateDisplay,
  generateCalendarDays,
  generateYears,
  navigateMonth,
  navigateYear,
  setMonth,
  setYear,
  parseDate,
  toISOFormat,
  convertDigits
} from './index';

const DEBUG = !!process.env.NEXT_PUBLIC_CAL_DEBUG;

const ACalendar: React.FC<CalendarProps> = ({
  language = 'fa',
  value,
  onChange,
  placeholder,
  showAsInput = true,
  className = '',
  disabled = false,
  minDate,
  maxDate,
  direction
}) => {
  const locale = getLocaleData(language);
  const calendarDirection = direction || locale.direction;

  const defaultPlaceholder = {
    fa: 'انتخاب تاریخ',
    en: 'Select Date',
    ar: 'اختر التاریخ'
  };

  const [state, setState] = useState<CalendarState>(() => {
    const currentMoment = createMoment(undefined, language);
    let selectedMoment: any | null = null;

    if (value) {
      if (typeof value === 'string' && value.trim() !== '') {
        selectedMoment = parseDate(value, language);
      } else if (typeof (value as any)?.isValid === 'function') {
        selectedMoment = (value as any).isValid() ? (value as any) : null;
      } else if (value instanceof Date && !isNaN(value.getTime())) {
        selectedMoment = createMoment(value.toISOString().slice(0, 10), language);
      }
      if (selectedMoment && selectedMoment.isValid()) {
        DEBUG && console.log('Initial date parsed:', value, '→', selectedMoment.format('jYYYY/jMM/jDD'));
      }
    }

    return {
      currentDate: selectedMoment && selectedMoment.isValid() ? selectedMoment.clone() : currentMoment,
      selectedDate: selectedMoment,
      showCalendar: false,
      showMonthSelector: false,
      showYearSelector: false,
      yearPage: 0
    };
  });

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isEmpty =
      value === '' ||
      value == null ||
      (typeof value === 'string' && (value as string).trim() === '') ||
      value === 'Invalid date';

    if (isEmpty) {
      setState(prev => {
        if (prev.selectedDate) {
          DEBUG && console.log('Clearing selected date');
          return { ...prev, selectedDate: null };
        }
        return prev;
      });
      return;
    }

  let parsedDate: any | null = null;
    if (typeof value === 'string') {
      parsedDate = parseDate(value, language);
    } else if (typeof (value as any)?.isValid === 'function') {
      parsedDate = (value as any).isValid() ? (value as any) : null;
    } else if (value instanceof Date && !isNaN(value.getTime())) {
      parsedDate = createMoment(value.toISOString().slice(0, 10), language);
    }

    if (parsedDate && parsedDate.isValid()) {
      setState(prev => {
  const sameAsBefore = prev.selectedDate?.isSame(parsedDate as any, 'day');
        if (sameAsBefore) {
          return prev;
        }
        DEBUG && console.log('Setting new date from value:', value, '→', parsedDate!.format('jYYYY/jMM/jDD'));
        return {
          ...prev,
          selectedDate: parsedDate!,
          currentDate: parsedDate!.clone()
        };
      });
    }
  }, [value, language]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setState(prev => ({
          ...prev,
          showCalendar: false,
          showMonthSelector: false,
          showYearSelector: false
        }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputClick = () => {
    if (!disabled) {
      setState(prev => ({
        ...prev,
        showCalendar: !prev.showCalendar,
        showMonthSelector: false,
        showYearSelector: false
      }));
    }
  };

  const handleMonthNavigation = (direction: 'prev' | 'next') => {
    setState(prev => ({
      ...prev,
      currentDate: navigateMonth(prev.currentDate, direction, language)
    }));
  };

  const handleYearNavigation = (direction: 'prev' | 'next') => {
    setState(prev => ({
      ...prev,
      currentDate: navigateYear(prev.currentDate, direction, language)
    }));
  };

  const handleMonthSelectorToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    DEBUG && console.log('Month selector toggled');
    setState(prev => ({
      ...prev,
      showMonthSelector: !prev.showMonthSelector,
      showYearSelector: false
    }));
  };

  const handleYearSelectorToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    DEBUG && console.log('Year selector toggled');
    setState(prev => ({
      ...prev,
      showYearSelector: !prev.showYearSelector,
      showMonthSelector: false
    }));
  };

  const handleMonthSelect = (monthIndex: number) => {
    DEBUG && console.log('Month selected:', monthIndex, locale.months[monthIndex]);
    const newDate = setMonth(state.currentDate, monthIndex, language);
    setState(prev => ({
      ...prev,
      currentDate: newDate,
      showMonthSelector: false,
      showYearSelector: false
    }));
  };

  const handleYearSelect = (year: number) => {
    DEBUG && console.log('Year selected:', year);
    const newDate = setYear(state.currentDate, year, language);
    setState(prev => ({
      ...prev,
      currentDate: newDate,
      showYearSelector: false,
      showMonthSelector: false
    }));
  };

  const handleYearPageNavigation = (direction: 'prev' | 'next') => {
    setState(prev => ({
      ...prev,
      yearPage: direction === 'next' ? prev.yearPage + 1 : prev.yearPage - 1
    }));
  };

  const handleDateSelect = (date: any) => {
    DEBUG && console.log('Date selected:', date);
    const newSelectedDate = date.clone();

    setState(prev => ({
      ...prev,
      selectedDate: newSelectedDate,
      showCalendar: showAsInput ? false : prev.showCalendar,
      showMonthSelector: false,
      showYearSelector: false
    }));

    if (onChange) {
      const isoDate = toISOFormat(newSelectedDate);
      DEBUG && console.log('Calling onChange with:', isoDate);
      onChange(isoDate);
    }
  };

  const calendarDays = generateCalendarDays(state.currentDate, state.selectedDate, language, { minDate, maxDate });
  const years = generateYears(state.currentDate, state.yearPage, language);

  const displayValue = state.selectedDate 
    ? formatDateDisplay(state.selectedDate, language)
    : '';

  const getCurrentMonth = () => {
    if (language === 'fa') {
      return locale.months[state.currentDate.jMonth()];
    } else {
      return locale.months[state.currentDate.month()];
    }
  };

  const getCurrentYear = () => {
    const year = language === 'fa' ? state.currentDate.jYear() : state.currentDate.year();
    return convertDigits(year.toString(), locale.digits);
  };

  const renderInput = () => (
    <div 
      className={`a-calendar-input ${disabled ? 'disabled' : ''}`}
      onClick={handleInputClick}
    >
      <span className={displayValue ? 'input-text has-value' : 'input-text placeholder'}>
        {displayValue || placeholder || defaultPlaceholder[language]}
      </span>
      <span className="calendar-icon">📅</span>
    </div>
  );

  const renderHeader = () => (
    <div className="calendar-header">
      <div className="header-section">
        <button 
          type="button"
          className="nav-btn" 
          onClick={() => handleYearNavigation('prev')}
          aria-label="Previous Year"
        >
          {calendarDirection === 'rtl' ? '→' : '←'}
        </button>
        <button 
          type="button"
          className="month-year-btn"
          onClick={handleYearSelectorToggle}
        >
          {getCurrentYear()}
        </button>
        <button 
          type="button"
          className="nav-btn" 
          onClick={() => handleYearNavigation('next')}
          aria-label="Next Year"
        >
          {calendarDirection === 'rtl' ? '←' : '→'}
        </button>
      </div>

      <div className="header-section">
        <button 
          type="button"
          className="nav-btn" 
          onClick={() => handleMonthNavigation('prev')}
          aria-label="Previous Month"
        >
          {calendarDirection === 'rtl' ? '→' : '←'}
        </button>
        <button 
          type="button"
          className="month-year-btn"
          onClick={handleMonthSelectorToggle}
        >
          {getCurrentMonth()}
        </button>
        <button 
          type="button"
          className="nav-btn" 
          onClick={() => handleMonthNavigation('next')}
          aria-label="Next Month"
        >
          {calendarDirection === 'rtl' ? '←' : '→'}
        </button>
      </div>
    </div>
  );

  const renderMonthSelector = () => (
    <div className="selector-dropdown">
      <div className="month-grid">
        {locale.months.map((month, index) => {
          const isSelected = language === 'fa' 
            ? state.currentDate.jMonth() === index
            : state.currentDate.month() === index;
          
          return (
            <button
              type="button"
              key={index}
              className={`month-item ${isSelected ? 'selected' : ''}`}
              onClick={() => handleMonthSelect(index)}
            >
              {month}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderYearSelector = () => (
    <div className="selector-dropdown">
      <div className="year-selector-header">
        <button 
          type="button"
          className="year-nav-btn"
          onClick={() => handleYearPageNavigation('prev')}
          aria-label="Previous 20 Years"
        >
          {calendarDirection === 'rtl' ? '»' : '«'}
        </button>
        <span className="year-range-title">
          {language === 'fa' ? 'سال' : language === 'ar' ? 'السنة' : 'Year'}
        </span>
        <button 
          type="button"
          className="year-nav-btn"
          onClick={() => handleYearPageNavigation('next')}
          aria-label="Next 20 Years"
        >
          {calendarDirection === 'rtl' ? '«' : '»'}
        </button>
      </div>
      <div className="year-grid">
        {years.map((year) => {
          const currentYear = language === 'fa' ? state.currentDate.jYear() : state.currentDate.year();
          const isSelected = currentYear === year;
          
          return (
            <button
              type="button"
              key={year}
              className={`year-item ${isSelected ? 'selected' : ''}`}
              onClick={() => handleYearSelect(year)}
            >
              {convertDigits(year.toString(), locale.digits)}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderCalendarDays = () => (
    <div className="calendar-body">
      <div className="days-header">
        {locale.weekDaysShort.map((dayName, index) => (
          <div key={index} className="day-name">
            {dayName}
          </div>
        ))}
      </div>
      <div className="calendar-days-grid">
        {calendarDays.map((day, index) => (
          <button
            type="button"
            key={index}
            className={`calendar-day ${
              day.isCurrentMonth ? 'current-month' : 'other-month'
            } ${day.isToday ? '' : ''} ${
              day.isSelected ? 'selected' : ''
            } ${day.isDisabled ? 'disabled' : ''}`}
            onClick={() => !day.isDisabled && handleDateSelect(day.date)}
            disabled={day.isDisabled}
          >
            {day.displayText}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div 
      ref={containerRef}
      className={`a-calendar-container ${className}`}
      dir={calendarDirection}
    >
      {showAsInput && renderInput()}
      {(showAsInput ? state.showCalendar : true) && (
        <div className={showAsInput ? 'calendar-dropdown' : ''}>
          <div className="calendar-main">
            {renderHeader()}
            {state.showMonthSelector && renderMonthSelector()}
            {state.showYearSelector && renderYearSelector()}
            {!state.showMonthSelector && !state.showYearSelector && renderCalendarDays()}
          </div>
        </div>
      )}
    </div>
  );
};

export default ACalendar;
