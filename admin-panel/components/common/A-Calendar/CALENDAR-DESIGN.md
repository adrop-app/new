# تقویم چندزبانه A-Calendar

## طراحی و ویژگی‌ها

### 1. ساختار کلی
تقویم A-Calendar به گونه‌ای طراحی شده که با تغییر زبان، نوع تقویم نیز تغییر کند:

- **فارسی**: تقویم شمسی (هجری شمسی)
- **انگلیسی**: تقویم میلادی (گرگوری)
- **عربی**: تقویم قمری (هجری قمری)

### 2. ویژگی‌های اصلی

#### 2.1 انتخاب ماه
- کلیک روی نام ماه → باز شدن لیست **3×4** ماه‌ها
- 12 ماه در قالب شبکه 3 ستون و 4 ردیف
- امکان انتخاب مستقیم ماه

#### 2.2 انتخاب سال
- کلیک روی سال → باز شدن لیست **4×5** سال‌ها
- هر صفحه شامل 20 سال (4 ستون × 5 ردیف)
- دکمه‌های navigation برای حرکت بین صفحات 20‌تایی
- فلش عقب/جلو برای مشاهده سال‌های قبل/بعد

#### 2.3 نمایش تقویم
- تقویم اصلی 7×6 (7 روز هفته × 6 هفته)
- نمایش نام روزهای هفته
- تشخیص روز جاری
- تشخیص روزهای انتخاب شده

### 3. ساختار فایل‌ها

```
A-Calendar/
├── CALENDAR-DESIGN.md          # این فایل
├── index.ts                    # Export اصلی
├── A-Calendar.tsx              # کامپوننت اصلی
├── calendar-styles.css         # استایل‌های CSS
├── calendar-types.ts           # تایپ‌های TypeScript
├── calendar-utils.ts           # توابع کمکی
└── locales/                    # فایل‌های ترجمه
    ├── fa.ts                   # فارسی (شمسی)
    ├── en.ts                   # انگلیسی (میلادی)
    └── ar.ts                   # عربی (قمری)
```

### 4. Props و Interface

```typescript
interface CalendarProps {
  language: 'fa' | 'en' | 'ar';           // زبان
  value?: string;                         // تاریخ انتخاب شده
  onChange?: (date: string) => void;      // callback تغییر تاریخ
  placeholder?: string;                   // متن placeholder
  showAsInput?: boolean;                  // نمایش به صورت input
  className?: string;                     // کلاس CSS اضافی
  disabled?: boolean;                     // غیرفعال کردن
  minDate?: string;                       // حداقل تاریخ
  maxDate?: string;                       // حداکثر تاریخ
}
```

### 5. سیستم زبان

#### 5.1 فارسی (تقویم شمسی)
- ماه‌ها: فروردین، اردیبهشت، خرداد، تیر، مرداد، شهریور، مهر، آبان، آذر، دی، بهمن، اسفند
- روزهای هفته: شنبه، یکشنبه، دوشنبه، سه‌شنبه، چهارشنبه، پنج‌شنبه، جمعه
- اعداد فارسی: ۰۱۲۳۴۵۶۷۸۹

#### 5.2 انگلیسی (تقویم میلادی)
- ماه‌ها: January, February, March, April, May, June, July, August, September, October, November, December
- روزهای هفته: Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday
- اعداد انگلیسی: 0123456789

#### 5.3 عربی (تقویم قمری)
- ماه‌ها: محرم، صفر، ربیع الأول، ربیع الثانی، جمادی الأولی، جمادی الثانیة، رجب، شعبان، رمضان، شوال، ذو القعدة، ذو الحجة
- روزهای هفته: الأحد، الاثنین، الثلاثاء، الأربعاء، الخمیس، الجمعة، السبت
- اعداد عربی: ۰۱۲۳۴۵۶۷۸۹

### 6. نحوه استفاده

```jsx
import ACalendar from '@/components/common/A-Calendar';

// تقویم فارسی
<ACalendar 
  language="fa" 
  value={date} 
  onChange={setDate} 
  placeholder="انتخاب تاریخ" 
/>

// تقویم انگلیسی
<ACalendar 
  language="en" 
  value={date} 
  onChange={setDate} 
  placeholder="Select Date" 
/>

// تقویم عربی
<ACalendar 
  language="ar" 
  value={date} 
  onChange={setDate} 
  placeholder="اختر التاریخ" 
/>
```

### 7. قابلیت‌های پیشرفته

- **Responsive Design**: قابل استفاده در موبایل و دسکتاپ
- **Keyboard Navigation**: پشتیبانی از کیبورد
- **Accessibility**: سازگار با screen reader ها
- **RTL/LTR Support**: پشتیبانی از راست‌چین و چپ‌چین
- **Theme Support**: قابلیت تغییر تم
- **Custom Styling**: امکان سفارشی‌سازی ظاهر

### 8. توابع کمکی

- `convertDate()`: تبدیل بین انواع تقویم
- `formatDate()`: فرمت کردن تاریخ
- `validateDate()`: اعتبارسنجی تاریخ
- `getMonthDays()`: دریافت روزهای ماه
- `isToday()`: تشخیص روز جاری
- `getWeekDays()`: دریافت روزهای هفته

### 9. پشتیبانی از کتابخانه‌ها

- **moment-jalaali**: برای تقویم شمسی
- **moment-hijri**: برای تقویم قمری
- **moment.js**: برای تقویم میلادی

### 10. نکات مهم

1. تاریخ‌ها همیشه در فرمت ISO ذخیره می‌شوند
2. تبدیل بین تقویم‌ها فقط برای نمایش است
3. validation تاریخ بر اساس نوع تقویم انجام می‌شود
4. پشتیبانی از timezone های مختلف
5. optimized performance برای render کردن تقویم‌های بزرگ

## نتیجه‌گیری

این طراحی تقویم A-Calendar امکان استفاده در پروژه‌های چندزبانه را فراهم می‌کند و با تغییر زبان، نوع تقویم نیز به صورت خودکار تغییر می‌کند.
