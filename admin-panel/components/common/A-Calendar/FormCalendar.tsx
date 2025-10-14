import React, { forwardRef, useImperativeHandle } from 'react';
import ACalendar from './A-Calendar';
import { CalendarProps } from './calendar-types';

interface FormCalendarProps extends Omit<CalendarProps, 'onChange'> {
  value?: any;
  onChange?: (value: string) => void;
}

const FormCalendar = forwardRef<any, FormCalendarProps>((props, ref) => {
  const { value, onChange, ...restProps } = props;

  useImperativeHandle(ref, () => ({
    focus: () => {},
    blur: () => {},
  }));

  return (
    <ACalendar
      {...restProps}
  value={value}
      onChange={(date) => {
        onChange?.(date);
      }}
    />
  );
});

FormCalendar.displayName = 'FormCalendar';

export default FormCalendar;
