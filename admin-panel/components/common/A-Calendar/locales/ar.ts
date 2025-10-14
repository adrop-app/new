import { LocaleData } from '../calendar-types';

export const arLocale: LocaleData = {
  months: [
    'محرم', 'صفر', 'ربیع الأول', 'ربیع الثانی',
    'جمادی الأولی', 'جمادی الثانیة', 'رجب', 'شعبان',
    'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
  ],
  weekDays: [
    'الأحد', 'الاثنین', 'الثلاثاء', 'الأربعاء',
    'الخمیس', 'الجمعة', 'السبت'
  ],
  weekDaysShort: [
    'أحد', 'اثن', 'ثلا', 'أرب', 'خمی', 'جمع', 'سبت'
  ],
  direction: 'rtl',
  digits: ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'],
  formatPattern: 'iYYYY/iMM/iDD'
};
