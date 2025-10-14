راهنمای به‌روزشده «بازاریابی» — همگام با کمپین‌های درون‌اپ/پاپ‌آپ (MVP)

هدف

یکپارچه‌سازی کمپین‌های درون‌اپ/پاپ‌آپ با سگمنت‌ها، بودجه و گزارشات. تمرکز فعلی: بدون نیاز به API خارجی (SMS فعلاً خارج از دامنه).

وضعیت تب‌ها (این صفحه در کد حاضر کامل و پایدار است)

- داشبورد: Done — کارت‌های آماری و کمپین‌های اخیر. منبع: `/api/marketing/dashboard`.
- کمپین‌ها: Done (پایه) — آماده توسعه برای کانال In‑App/Popup به‌عنوان Channel جدید.
- کوپن‌ها: Done — Prisma CRUD + ویرایش/اعتبارسنجی.
- پیام‌ها: Done — پیام‌ها و زمان‌بندی/ارسال پایه.
- بخش‌بندی (Segments): Done — DB‑backed و Preview.
- ارجاع (Referrals): Done — Prisma CRUD، به‌روزرسانی Mapping UI.
- شبکه‌های اجتماعی: Disabled — از تب‌ها حذف شده.
- بودجه: Done (پایه) — مدیریت بودجه‌های بازاریابی.
- گزارشات: Done (پایه) — آمار ترکیبی صفحه داشبورد + گزارش‌های ساده.

بازچینی پیشنهادی تب‌ها (برای آینده، بدون شکستن وضعیت فعلی)

- کمپین‌ها (Campaigns) — کمپین‌ساز واحد با Channel: IN_APP | POPUP | MESSAGE (بعداً: PUSH/EMAIL)
- مخاطبان (جایگزین «بخش‌بندی»)
- پیشنهادها (Offers) — ادغام «کوپن‌ها» و «ارجاع» در یک تب با دو زیربخش
- بودجه، گزارشات، داشبورد

MVP کمپین‌های درون‌اپ/پاپ‌آپ

- انواع نمایش: Modal، Banner/Sticky Bar، Drawer، Interstitial، Tooltip
- تریگرها: ورود صفحه، بعد X ثانیه، اسکرول Y٪، Exit‑intent (دسکتاپ)، رویدادی (اولین ورود/اولین خرید)
- تارگتینگ: بر اساس Segments موجود (IDها یا Query JSON)
- Frequency‑capping: محلی با LocalStorage (کلید per campaignId) + گزینه سروری برای سخت‌گیرانه
- زمان‌بندی: Start/End + برنامه‌ریزی یک‌باره یا تکرارشونده ساده
- اندازه‌گیری: Impression / Click / Dismiss / Goal (مثل کلیک “سفارش بده”) — گزارش در Reports

مدل داده و همگام‌سازی با بودجه

- مدل موجود در Prisma: `MarketingCampaign` و `MarketingBudget` (در `prisma/schema.prisma`) — شامل بودجه و بودجه مصرف‌شده.
- توسعه پیشنهادی فیلدها برای IN_APP/POPUP (در صورت نیاز):
  - channel: enum('IN_APP','POPUP','MESSAGE', ...)
  - config: Json (نوع نمایش، موقعیت، متن/دکمه‌ها، theme)
  - triggers: Json (pagePath, onLoadDelayMs, onScrollPct, exitIntent, eventName)
  - targeting: Json (segmentIds: number[], extraRules)
  - caps: Json ({ dailyCap, monthlyCap, maxImpressionsPerUser })
  - metrics: Json (impressions, clicks, dismiss, goals)
  - schedule: DateRange (startAt, endAt)
- لینک بودجه: `MarketingCampaign.budget` و `spentBudget` با enforce محدودیت هنگام شمارش Impression/Click (برای کانال داخلی، هزینه می‌تواند صفر یا ثابت باشد).

APIهای موردنیاز (پایه)

- Campaigns (استفاده مجدد/گسترش):
  - `GET /api/marketing/campaigns?channel=IN_APP|POPUP` — لیست کمپین‌ها
  - `POST /api/marketing/campaigns` — ایجاد کمپین با فیلدهای بالا
  - `GET /api/marketing/campaigns/[id]` — جزئیات کمپین
  - `PUT /api/marketing/campaigns/[id]` — ویرایش/توقف/ازسرگیری
  - `DELETE /api/marketing/campaigns/[id]` — حذف
- رخدادها (Metrics):
  - `POST /api/marketing/campaigns/[id]/events` — { type: 'impression'|'click'|'dismiss'|'goal', meta? } — بروزرسانی متریک + کنترل cap/budget
- Redirect/UTM/QR (برای Click‑to‑Chat و لینک‌ها):
  - `GET /go/[slug]` — ثبت کلیک + ریدایرکت به URL مقصد (برای شمارش خارج از صفحه)

فرانت‌اند — رندر و اتصال

- رندر کلاینتی In‑App/Popup:
  - Provider سبک در ریشه اپ اضافه شد: `components/providers/CampaignRendererProvider.tsx` و در `app/layout.tsx` تزریق شده است.
  - از کمپین‌های کانال IN_APP/POPUP خوانده و بر اساس مسیر و کپینگ روزانه کاربر نمایش می‌دهد (LocalStorage).
  - رویدادها (impression/click/dismiss) به `POST /api/marketing/campaigns/[id]/events` ارسال می‌شود.
- اسلات‌های تبلیغ داخلی:
  - نقاط ثابت در صفحات (Dashboard/منو/سبد) که از `CampaignsTab` قابل مدیریت‌اند (انتخاب کمپین بنری برای هر اسلات)
- Click‑to‑Chat (بدون OAuth):
  - تولید لینک سریع WhatsApp/Telegram (wa.me / t.me) + UTM؛ نمایش QR برای آفلاین

بودجه و Cap (بدون پول واقعی)

- تعریف Cap روزانه/ماهیانه بر اساس Impression/Click در `caps`
- Alertهای 50/80/100٪ مصرف؛ توقف خودکار کمپین در عبور از حد
- برای کانال‌های داخلی، `unitCost=0` یا مقدار ثابت فقط جهت گزارش‌دهی

امنیت و الزامات UX

- احترام به فرکانس‌کپینگ و قابلیت Close واضح در Popup
- محدودسازی نمایش در هر صفحه/سشن برای جلوگیری از مزاحمت
- ثبت حداقلی داده (بدون PII) در رویدادها؛ استفاده از IDهای داخلی

نقشه راه کوتاه (اجرا)

1) Backend:
   - گسترش `MarketingCampaign` برای IN_APP/POPUP (در صورت نیاز) + افزودن endpoint رویدادها
   - افزودن `app/go/[slug]` برای Redirect/UTM/QR
2) Frontend:
   - افزودن Controls در `CampaignsTab` برای ساخت کمپین IN_APP/POPUP (نوع، تریگر، تارگت، کپینگ)
   - پیاده‌سازی رندرر سبک + ثبت رویدادها
3) Reports:
   - نمایش متریک‌ها (Impression/Click/Dismiss/Goal) و مصرف Cap/بودجه

ارجاعات کدی مفید

- تب‌ها: `app/marketing/page.tsx` — Social حذف شده و بقیه تب‌ها فعال‌اند.
- کمپین‌ها: `components/marketing/CampaignsTab.tsx` — نقطه مناسب برای افزودن Channel IN_APP/POPUP.
- سگمنت‌ها: `components/marketing/SegmentsTab.tsx` و APIهای مرتبط — برای تارگتینگ استفاده می‌شود.
- بودجه: `components/marketing/BudgetTab.tsx` و مدل‌های `MarketingBudget`.
- ارجاع/کوپن: آماده پرزنت داخل Popup.

وضعیت اجرا (این مخزن)

- تب‌ها: فعال و پایدار (Social غیرفعال).
- Segments/Coupons/Messages/Referrals: Prisma‑backed — Done.
- In‑App/Popup: Started — Provider سراسری + فیلد `config` در Campaign + فیلدهای پایه فرم در `CampaignsTab` پیاده‌سازی شد.
- Redirect/UTM/QR: Planned.
- رویدادهای متریک: Planned.

گام بعدی

- تکمیل گزینه‌های Trigger (Delay/Scroll/Exit‑intent)، تارگتینگ Segment، و گزارش در تب Reports. مسیر `/go/[slug]` و endpoint رویداد حاضر است.
