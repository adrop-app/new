# پشتیبان‌گیری (Backup)

مرور کلی:
- ایجاد بک‌آپ دستی و تنظیم بک‌آپ خودکار بدون زمان‌بند خارجی؛ ذخیره در مسیر «server-backups».
- API واحد: `/api/backup-pro` با اکشن‌های list، create، download، restore، delete، auto.

قابلیت‌ها (بر اساس `app/backup/page.tsx` و `app/api/backup-pro/route.ts`):
- لیست بک‌آپ‌ها: GET /api/backup-pro?action=list → نمایش نام، تاریخ، حجم، نوع (manual/auto)، مکان (server/local/cloud)، رمزگذاری/فشرده‌سازی.
- ایجاد دستی: POST /api/backup-pro?action=create با بدنه { type: 'manual', location, encryption, compression } و پروگرس UI.
- دانلود: GET /api/backup-pro?action=download&id=... → دانلود فایل zip.
- حذف: DELETE /api/backup-pro?action=delete&id=... با تأیید modal.
- بازیابی: POST /api/backup-pro?action=restore { id } با هشدار غیرقابل بازگشت بودن.
- تنظیمات خودکار: GET/POST /api/backup-pro?action=auto → enabled, location, timeUnit(minute/hour/day/week/month), timeValue, encryption, compression.
- اجرای خودکار Inline: هر بار GET به API، checkAndRunAutoBackup() تنظیمات را می‌خواند و در صورت رسیدن زمان، بک‌آپ auto ایجاد می‌کند؛ nextRun/lastRun به‌روز می‌شود.

جزئیات فنی:
- مسیر ذخیره: server-backups/ + auto-settings.json.
- فشرده‌سازی: zlib.gzip؛ «رمزگذاری ساده» صرفاً Base64 برای داده (نمادین).
- checksum و متادیتا برای صحت فایل.

راهنمای استفاده سریع:
1) برای بک‌آپ دستی: در صفحه بک‌آپ روی «ایجاد بک‌آپ» بزنید؛ پس از اتمام، لیست بروزرسانی می‌شود.
2) برای فعال‌سازی خودکار: سوییچ «بک‌آپ خودکار» را روشن و بازه زمانی و تنظیمات را ذخیره کنید.
3) برای دانلود/حذف/بازیابی: از اکشن‌های جدول استفاده کنید.

نکات ایمنی/عملیاتی:
- بازیابی، داده فعلی را جایگزین می‌کند؛ قبل از اجرا بک‌آپ تازه بگیرید.
- برای فضای ذخیره، حجم فایل‌ها و تعداد نسخه‌ها را پایش کنید.
