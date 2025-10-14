# طرح پیاده‌سازی «پشتیبانی و تیکت» (نسخه جدید)

این سند نیازمندی‌ها، دامنه و طرح فنی پیاده‌سازی دوباره‌ی سیستم پشتیبانی را مشخص می‌کند. نسخه قدیمی پشتیبانی/تیکت به طور کامل حذف شد تا تعارضی ایجاد نشود.

## اهداف
- دو جریان تیکت:
  - پشتیبانی سوپراَدمین (رستوران/کافی‌شاپ ← سوپراَدمین)
  - پشتیبانی مشتریان رستوران (Customer ← Admin رستوران)
- استاندارد، چند-سازمانی (multi-tenant)، مقیاس‌پذیر و قابل ممیزی.
- ادغام هوش مصنوعی (Tiny Llama) برای پیشنهاد پاسخ/خلاصه‌سازی/تریاژ، با امکان پاسخ خودکار یا دستی.

## مدل داده (Prisma)
- Ticket
  - id, tenantId, channel: 'platform' | 'customer'
  - subject, status: 'open'|'pending'|'answered'|'closed'
  - priority: 'low'|'normal'|'high'|'urgent'
  - categoryId (nullable), assigneeId (nullable), createdBy (userId یا customerId)
  - lastActivityAt, aiSuggested (bool), meta JSON
- TicketMessage
  - id, ticketId, senderType: 'admin'|'superadmin'|'customer'|'system'
  - body (text/markdown), attachments JSON, isAI (bool), createdAt
- TicketCategory (اختیاری)
- KnowledgeBaseArticle (فاز ۲ برای RAG)

نکته: همه‌ی رکوردها tenant-safe هستند (tenantId اجباری مگر موارد عمومی).

## API (Next.js App Router)
- GET/POST `/api/tickets` (لیست/ایجاد)
  - فیلترها: channel, status, priority, category, search, from..to
- GET/PUT `/api/tickets/{id}` (دریافت/ویرایش: status, priority, assignee, subject)
- GET/POST `/api/tickets/{id}/messages` (گفتگو: لیست/افزودن پیام + فایل)
- اکشن‌ها: `/api/tickets/{id}/assign`, `/close`, `/reopen`
- AI:
  - POST `/api/ai/tickets/suggest-reply` → پیش‌نویس پاسخ Tiny Llama
  - POST `/api/ai/tickets/triage` → پیشنهاد دسته/اولویت/ارجاع
  - POST `/api/ai/tickets/summarize` → خلاصه گفتگو

امنیت: احراز هویت و authorization بر پایه نقش و tenantId. ثبت AuditLog برای تغییرات حساس.

## UI – Admin Panel (`/app/support`)
- تب 1: «پشتیبانی سوپراَدمین» (channel='platform')
  - لیست تیکت‌ها با فیلتر/جستجو، ساخت تیکت، وضعیت/اولویت/ارجاع، نمایش گفتگو، ارسال پیام/فایل.
  - دکمه «پیشنهاد پاسخ با هوش مصنوعی» + پیش‌نمایش و امکان ارسال.
- تب 2: «پشتیبانی مشتریان» (channel='customer')
  - مشابه تب قبل اما برای تیکت‌های مشتریان رستوران. سوییچ پاسخ خودکار برای الگوهای امن.
- تجربه چت، پیوست فایل/تصویر، unread indicators، صفحه‌بندی و جستجو.

## UI – Superadmin Panel
- صفحه رسیدگی مرکزی برای channel='platform' با صف‌ها/فیلترها، ارجاع، پاسخ، بستن/بازگشایی.

## ادغام Tiny Llama
- سرویس `aiService` برای:
  - پیشنهاد پاسخ (draft) بر اساس آخرین پیام‌ها + کانتکست تیکت.
  - خلاصه‌سازی گفتگو.
  - تریاژ (برچسب/اولویت/ارجاع پیشنهادی).
- Human-in-the-loop: پیش‌نویس AI قابل ویرایش و تأیید؛ پاسخ خودکار قابل تنظیم.

## مراحل پیاده‌سازی
1) افزودن مدل‌های Prisma + migration (Ticket, TicketMessage, ...)
2) پیاده‌سازی API اصلی تیکت/پیام‌ها
3) پیاده‌سازی UI دو تب در `/app/support` (Admin Panel)
4) پیاده‌سازی داشبورد سوپراَدمین (در `superadmin-panel`)
5) یکپارچه‌سازی Tiny Llama (سرویس AI + پرامپت‌ها)
6) تست، لاگ، خطایابی و مستندسازی.

## نکات امنیتی و عملکردی
- محدودیت حجم/نوع فایل پیوست، اسکن ساده محتوای مشکوک.
- ماسک داده حساس در لاگ‌ها و پرامپت AI.
- ایندکس مناسب DB بر روی (tenantId, channel, status, priority, lastActivityAt).
- نرخ‌محدودسازی (Rate limit) برای APIهای پیام برای جلوگیری از اسپم.

---
این سند مرجع اجرا است. با تأیید شما، مرحله 1 (مدل‌ها و API پایه) آغاز می‌شود.