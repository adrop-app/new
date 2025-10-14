# رزرو (Reservation)

مرور کلی:
- مدیریت رزروها با تاریخ شمسی (moment-jalaali)، مراحل ثبت رزرو، بررسی ظرفیت میزها و تغییر وضعیت رزرو.
- APIها: GET /api/reservations، GET /api/reservations/check-availability، POST /api/reservations، PUT /api/reservations.

قابلیت‌ها (بر اساس کد صفحه `app/reservation/page.tsx`):
- لیست رزروها و بارگذاری اولیه با fetchReservations().
- بررسی ظرفیت: checkAvailability(date, time, partySize) → آمار میزهای آزاد/اشغال و پیشنهادهای زمانی.
- ثبت رزرو: submitReservation(data) شامل اطلاعات مشتری، تاریخ/زمان، تعداد نفرات، میز، یادداشت.
- تغییر وضعیت: updateReservationStatus(id, status) با وضعیت‌های pending/confirmed/seated/completed/cancelled (+ حالت‌های حروف بزرگ).
- تقویم/زمان: TimePicker، Calendar، Tabs، Steps برای جریان رزرو.
- کمکی‌های تاریخ: تبدیل/فرمت شمسی-میلادی، نام روز فارسی، تاریخ امروز شمسی.

نکات پیاده‌سازی:
- داده‌های جدول شامل tableId و شیء table برای ظرفیت/مکان است.
- اعلان‌ها و خطاها با App.useApp().
- می‌توان خروجی گزارش/اکسل را در آینده اضافه کرد.

راهنمای استفاده سریع:
1) تاریخ/ساعت و تعداد نفرات را تعیین و «بررسی ظرفیت» را بزنید.
2) از پیشنهادها یا جدول میزها، میز مناسب را انتخاب کنید.
3) رزرو را ثبت و در لیست وضعیت را مدیریت کنید.
