
# مشخصات جامع اپلیکیشن کاستومر (Customer App) - وضعیت پیاده‌سازی
1. **صفحه اصلی (`/`)** ✅
   - دکمه‌های دسترسی سریع
   - نمایش آیتم‌ها از `/api/menu/items`
   - جستجو و فیلتر بر اساس دسته‌بندی
   - افزودن به سبد خرید

   - ثبت سفارش در `/api/orders`
   - پیش‌پر کردن فرم از پروفایل محلی
   - لینک ردیابی برای هر سفارش

   - دکمه بروزرسانی دستی

7. **رزرو میز (`/reservation`)** ✅
   - دریافت میزها از `/api/tables/public`
   - نمایش اطلاعات از branding API
   - آدرس، تلفن، نقشه Google Maps
- **Navigation**: Bottom navigation با badge تعداد آیتم‌های سبد ✅
- **Responsive Design**: Grid layout برای موبایل و دسکتاپ ✅
- `GET /api/menu/items` - دریافت آیتم‌های منو ✅
- `GET /api/orders` - دریافت سفارش‌ها ✅
- `POST /api/reservation` - ثبت رزرو ✅
- `GET /api/settings/restaurant` - اطلاعات رستوران ✅
- نظرسنجی/بازخورد: فرم‌های CSAT/NPS/Feedback برای غذاها و سرویس، همگام با Marketing/Reports و Support.

- میزها (Tables): اسکن/باز کردن لینک QR هر میز برای شروع سفارش در محل.
- پرداخت/کوپن/تخفیف (Marketing/Payments): اعمال کوپن، نمایش تخفیف‌ها؛ هدایت به درگاه پرداخت سازگار با Integrations.
- پشتیبانی (Support): ثبت تیکت/گزارش مشکل و گفت‌وگو با پشتیبانی.
- هوش مصنوعی (AI Assistant): چت با مدل برای پاسخ به سوالات درباره منو، ساعات کاری، آدرس، تخفیف‌ها، رزرو، وضعیت سفارش؛ استفاده از دانش ثبت‌شده در ادمین.
## 2) معماری پیشنهادی و زبان/فریم‌ورک
- Frontend: React Native (برای iOS/Android) یا Next.js (PWA) — ترجیح: React Native برای تجربه بومی + PWA سبک با Next.js در آینده.
- UI: NativeBase/React Native Paper/Ant Design Mobile (در RN). اگر PWA: Ant Design Web (همخوانی بصری).
- شبکه/API: fetch/axios با لایه API client مشترک و کلاس BaseApi.
- i18n: i18next با پشتیبانی fa-IR و en-US.
- پرداخت: هدایت وب‌ویو/DEEPLINK به PSP‌های پشتیبانی‌شده در Integrations (زرین‌پال/زیبال/... ).
  - src/
    - screens/ (Home, Menu, Cart, Checkout, Orders, OrderTracking, Reservation, Profile, Loyalty, Support, Auth)
    - components/
    - stores/ (Zustand)
    - hooks/
    - utils/ (date, currency, validation)
    - navigation/
    - assets/
    - i18n/
    - types/


## 3) قراردادهای API (هم‌خوان با پنل ادمین)
- Menu
  - GET /api/menu/items?category=&q=&page=&pageSize=
  - GET /api/menu/categories
- Orders
  - POST /api/orders { items:[{id, qty, notes}], tableId?, addressId?, deliveryMethod, couponCode? }
  - GET /api/orders/:id
  - GET /api/loyalty/profile
- Coupons
  - GET /api/delivery/:id
  - GET /api/tickets/my
  - GET /api/ai/conversations → لیست مکالمات کاربر
  - GET /api/ai/conversations/:id → جزئیات مکالمه
- Restaurant Info
  - GET /api/restaurant/public-profile → { name, branches:[{address,phone,hours,location}], rules, about, social }
- Surveys/Feedback
  - GET /api/surveys/active?trigger=order|reservation
  - POST /api/surveys/submit { surveyId, answers:[{questionId, value}], meta:{ orderId?, reservationId? } }

نکته: مسیرهای دقیق ممکن است با پیاده‌سازی فعلی متفاوت باشند؛ این قراردادها با ساختارهای موجود در ادمین (orders, reservations, delivery, support) هماهنگ طراحی شده‌اند.


## 4) مدل‌های داده کلیدی (TypeScript)
- MenuItem { id, name, price, image, categoryId, description, isAvailable }
- Category { id, name, icon? }
- CartItem { itemId, qty, notes? }
- Order { id, status, items:[{item,qty}], total, createdAt, eta?, deliveryMethod, address? }
- Reservation { id, date, time, partySize, status, table? }
- LoyaltyProfile { points, tier, nextReward? }
- Ticket { id, subject, status, priority, lastActivityAt }
- User { id, name, phone, email?, addresses: Address[] }
- Address { id, title, street, city, zipCode }
- AIMessage { id, role: 'user'|'assistant'|'system', content, createdAt }
- AIConversation { id, title, messages: AIMessage[], updatedAt }
- Survey { id, title, questions:[{ id, type:'csat'|'nps'|'rating'|'text'|'multi', label, options? }], trigger:'order'|'reservation'|'always' }
- SurveySubmission { id, surveyId, answers:[{ questionId, value }], createdAt, meta? }
- RestaurantPublicProfile { name, branches:[{ address, phone, hours, location:{lat,lng} }], rules?: string[], about?: string, social?: { instagram?, website?, map? } }


## 5) جریان‌های اصلی UX
- ورود/ثبت‌نام با OTP یا پسورد.
- مرور منو → افزودن به سبد → اعمال کوپن → پرداخت.
- رهگیری سفارش زنده (push یا polling) و اعلان‌ها.
- رزرو میز با تقویم شمسی + پیشنهاد ساعت‌های خلوت (از check-availability).
- پروفایل/آدرس‌ها/تاریخچه سفارش و رزرو.
- وفاداری: نمایش امتیاز و پاداش‌ها.
- پشتیبانی: ایجاد تیکت و گفتگو.
- دستیار هوش مصنوعی: تب/شناور چت؛ پیشنهاد سریع (FAQ منو/ساعات/آدرس/رزرو/وضعیت سفارش). امکان پیوست کانتکست سفارش/رزرو.
- نظرسنجی: نمایش کارت/مودال بعد از تکمیل سفارش/رزرو؛ مسیر مستقل “Feedback” در پروفایل.
- اطلاعات رستوران: صفحه عمومی با آدرس‌ها، ساعات، قوانین و مسیر‌یابی نقشه.


## 6) امنیت و مجوزها
- OAuth/JWT + Refresh؛ نگهداری امن توکن‌ها.
- نرخ‌محدودسازی روی APIهای حساس (login, tickets, orders, ai/chat).
- اعتبارسنجی فرم‌ها سمت کلاینت + سرور.
- ضدتقلب کوپن/پرداخت (سرور-ساید).
- تعدیل محتوا در AI: فیلتر پیام‌های نامناسب قبل از ارسال به مدل؛ حریم خصوصی داده‌ها.


## 7) کارایی و آف‌لاین
- Cache اولیه منو/دسته‌ها.
- Retry/Queue برای درخواست‌های غیرهمگام (پیام پشتیبانی، ارسال نظرسنجی) در قطعی موقت.
- استریم پاسخ AI و fall back به polling.
- تصاویر با اندازه مناسب و Lazy.


## 8) تست و کیفیت
- Unit: Jest + React Testing Library.
- E2E: Detox (RN) یا Playwright (PWA).
- قرارداد API: MSW/Contract Tests.
- تست محتوای AI: snapshot مکالمات نمونه + تست‌های سانسور ورودی‌ها.
- تست نظرسنجی: تریگر پس از سفارش/رزرو و ارسال موفق.


## 9) دیپلوی و استورها
- CI/CD با Fastlane (iOS/Android) و GitHub Actions.
- پیکربندی محیط‌ها: dev/stage/prod.


## 10) ساختار پوشه نمونه (RN)
```
src/
  api/
    http.ts
    menu.ts
    orders.ts
    reservations.ts
    loyalty.ts
    support.ts
    ai.ts
    surveys.ts
    restaurant.ts
  components/
    AIChat/
    Survey/
  screens/
    Home/
    Menu/
    Cart/
    Checkout/
    Orders/
    OrderTracking/
    Reservation/
    Loyalty/
    Profile/
    Support/
    Auth/
    AIChat/
    RestaurantInfo/
  stores/
    cart-store.ts
    user-store.ts
    orders-store.ts
    ai-store.ts
    surveys-store.ts
  navigation/
    index.tsx
  i18n/
    fa.json
    en.json
  utils/
    date.ts
    currency.ts
  types/
```


## 11) نقشه راه (Milestones)
- M1: Auth + Menu + Cart + Checkout (پرداخت تستی)
- M2: Orders Tracking + Notifications + Coupons
- M3: Reservations + Loyalty
- M4: AI Assistant (Chat/Conversations) + Restaurant Info + Surveys
- M5: Support + Polishing + Accessibility + Store Submission


## 12) هم‌خوانی با پنل ادمین
- زبان/تایپ‌اسکریپت مشترک.
- تاریخ شمسی همگون (moment-jalaali/dayjs-jalali).
- قراردادهای API مطابق ماژول‌های ادمین (orders/reservations/delivery/support/marketing/loyalty + ai-training + settings).
- امکان اشتراک برخی Type/DTOها در پکیج مشترک داخلی در آینده.
