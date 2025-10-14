'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Moment } from 'moment-jalaali';
import { 
  CalendarProps, 
  CalendarState, 
  MONTH_GRID, 
  YEAR_GRID,
  CalendarLanguage 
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
} from './calendar-utils';
import './calendar-styles.css';

// Enable logs only when NEXT_PUBLIC_CAL_DEBUG is defined (build-time flag)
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
  // Get locale data
  const locale = getLocaleData(language);
  const calendarDirection = direction || locale.direction;
  
  // Default placeholder based on language
  const defaultPlaceholder = {
    fa: 'انتخاب تاریخ',
    en: 'Select Date',
    ar: 'اختر التاریخ'
  };

  // State
  const [state, setState] = useState<CalendarState>(() => {
    const currentMoment = createMoment(undefined, language);
    let selectedMoment: Moment | null = null;

    if (value) {
      if (typeof value === 'string' && value.trim() !== '') {
        selectedMoment = parseDate(value, language);
      } else if (typeof (value as any)?.isValid === 'function') {
        // Moment-like
        selectedMoment = (value as any).isValid() ? (value as Moment) : null;
      } else if (value instanceof Date && !isNaN(value.getTime())) {
        selectedMoment = createMoment(value.toISOString().slice(0, 10), language);
      }
      if (selectedMoment && selectedMoment.isValid()) {
        // Defensive: If year is out of range, fallback to now
        let jy = selectedMoment.jYear ? selectedMoment.jYear() : selectedMoment.year();
        if (language === 'fa' && (jy < 1200 || jy > 2000)) {
          DEBUG && console.warn('Invalid Persian year detected in initial value:', jy, '→ fallback to now');
          selectedMoment = currentMoment.clone();
        }
        DEBUG && console.log('Initial date parsed:', value, '→', selectedMoment.format('jYYYY/jMM/jDD'));
      }
    }

    // Defensive: If selectedMoment is invalid or year is out of range, fallback to now
    let initialCurrentDate = selectedMoment && selectedMoment.isValid() ? selectedMoment.clone() : currentMoment;
    if (language === 'fa') {
      let jy = initialCurrentDate.jYear ? initialCurrentDate.jYear() : initialCurrentDate.year();
      if (jy < 1200 || jy > 2000) {
        DEBUG && console.warn('Invalid Persian year detected in currentDate:', jy, '→ fallback to now');
        initialCurrentDate = currentMoment.clone();
        selectedMoment = null;
      }
    }

    return {
      currentDate: initialCurrentDate,
      selectedDate: selectedMoment,
      showCalendar: false,
      showMonthSelector: false,
      showYearSelector: false,
      yearPage: 0
    };
  });

  const containerRef = useRef<HTMLDivElement>(null);

  // Update state when value changes from parent (avoid redundant updates/logs)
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
        // No change needed
        return prev;
      });
      return;
    }

    // Parse non-empty values
    let parsedDate: Moment | null = null;
    if (typeof value === 'string') {
      parsedDate = parseDate(value, language);
    } else if (typeof (value as any)?.isValid === 'function') {
      parsedDate = (value as any).isValid() ? (value as Moment) : null;
    } else if (value instanceof Date && !isNaN(value.getTime())) {
      parsedDate = createMoment(value.toISOString().slice(0, 10), language);
    }

    if (parsedDate && parsedDate.isValid()) {
      setState(prev => {
        const sameAsBefore = prev.selectedDate?.isSame(parsedDate as Moment, 'day');
        if (sameAsBefore) {
          return prev; // Prevent redundant updates/logs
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

  // Close dropdown on outside click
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

  // Handle input click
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

  // Check if calendar should open upwards
  const shouldOpenUpwards = () => {
    if (!containerRef.current) return false;
    
    const rect = containerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    
    // If less than 400px space below and more space above, open upwards
    return spaceBelow < 400 && spaceAbove > spaceBelow;
  };

  // Handle month navigation
  const handleMonthNavigation = (direction: 'prev' | 'next') => {
    setState(prev => ({
      ...prev,
      currentDate: navigateMonth(prev.currentDate, direction, language)
    }));
  };

  // Handle year navigation
  const handleYearNavigation = (direction: 'prev' | 'next') => {
    setState(prev => ({
      ...prev,
      currentDate: navigateYear(prev.currentDate, direction, language)
    }));
  };

  // Handle month selector toggle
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

  // Handle year selector toggle
  const handleYearSelectorToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  DEBUG && console.log('Year selector toggled');
    setState(prev => ({
      ...prev,
      showYearSelector: !prev.showYearSelector,
      showMonthSelector: false,
      // Reset paging when opening year selector to avoid stale pages (e.g., 3-digit years)
      yearPage: prev.showYearSelector ? prev.yearPage : 0
    }));
  };

  // Handle month selection
  const handleMonthSelect = (monthIndex: number) => {
  DEBUG && console.log('Month selected:', monthIndex, locale.months[monthIndex]);
    const newDate = setMonth(state.currentDate, monthIndex, language);
    setState(prev => ({
      ...prev,
      currentDate: newDate,
      showMonthSelector: false,
      showYearSelector: false,
      yearPage: 0
    }));
  };

  // Handle year selection
  const handleYearSelect = (year: number) => {
  DEBUG && console.log('Year selected:', year);
    const newDate = setYear(state.currentDate, year, language);
    setState(prev => ({
      ...prev,
      currentDate: newDate,
      showYearSelector: false,
      showMonthSelector: false,
      yearPage: 0
    }));
  };

  // Handle year page navigation
  const handleYearPageNavigation = (direction: 'prev' | 'next') => {
    setState(prev => ({
      ...prev,
      yearPage: direction === 'next' ? prev.yearPage + 1 : prev.yearPage - 1
    }));
  };

  // Handle date selection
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

  // Generate calendar data
  const calendarDays = generateCalendarDays(state.currentDate, state.selectedDate, language);
  const years = generateYears(state.currentDate, state.yearPage, language);

  // Format display value
  const displayValue = state.selectedDate 
    ? formatDateDisplay(state.selectedDate, language)
    : '';

  // Get current month and year for display
  const getCurrentMonth = () => {
    if (language === 'fa') {
      return locale.months[state.currentDate.jMonth()];
    } else {
      return locale.months[state.currentDate.month()];
    }
  };

  const getCurrentYear = () => {
    if (language === 'fa') {
      const jy = parseInt(state.currentDate.format('jYYYY'), 10);
      return convertDigits(jy.toString(), locale.digits);
    }
    return convertDigits(state.currentDate.year().toString(), locale.digits);
  };

  // Render input field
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

  // Render calendar header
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

  // Render month selector (3x4 grid)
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

  // Render year selector (4x5 grid)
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

  // Render calendar days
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
            } ${day.isToday ? 'today' : ''} ${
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

  // Main render
  return (
    <div 
      ref={containerRef}
      className={`a-calendar-container ${className}`}
      dir={calendarDirection}
    >
      {showAsInput && renderInput()}
      
      {(showAsInput ? state.showCalendar : true) && (
        <div className={`${showAsInput ? "calendar-dropdown" : ""} ${shouldOpenUpwards() ? "position-top" : ""}`}>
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
