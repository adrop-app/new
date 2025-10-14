# راهنمای تم و ظاهر اپ کاستومر

هدف: ایجاد ظاهری مدرن و هماهنگ با پنل ادمین (الهام از Ant Design v5)، پشتیبانی RTL و حالت تاریک.

- سبک بصری: مینیمال، کارت‌محور، گوشه‌های گرد (radius 10-12)، سایه‌های نرم.
- رنگ‌ها: Primary آبی 600 (#1677ff)، Success سبز 500 (#52c41a)، Warning نارنجی 500 (#fa8c16)، Error قرمز 500 (#ff4d4f)، خنثی خاکستری.
- تایپوگرافی: فونت فارسی IRANSans یا Vazirmatn؛ اندازه‌های 12-14-16-20-24.
- آیکن‌ها: Phosphor Icons/React Native Vector Icons با مجموعه outline/duotone.
- حالت تاریک: بر پایه همان توکن‌ها با سطوح پس‌زمینه تیره (#0f172a/#111827) و متن روشن.
- RTL: فعال‌سازی کامل جهت راست‌به‌چپ، آیکن‌های جهت‌دار آینه‌ای.

فایل‌های تم:
- src/theme/tokens.ts: تعریف توکن‌های رنگ/فاصله/تایپوگرافی.
- src/theme/ThemeProvider.tsx: Context و hook `useTheme()`؛ سوییچر Light/Dark و RTL.

مولفه‌های پایه:
- Button, Card, Text, Badge با مصرف توکن‌ها.

ناوبری:
- Bottom Tabs با 5 تب اصلی (Home, Menu, Cart, Orders, Profile) + گزینه AI Chat شناور.
