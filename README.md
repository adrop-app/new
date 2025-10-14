# 🍕 A-DROP - Advanced Restaurant Management System

---

## Repository & Contact Information

🔗 **Repository URL:** [https://github.com/adrop-app/adrop.git](https://github.com/adrop-app/adrop.git)
👤 **GitHub Username:** adrop-app
📧 **Email:** adrop.app.ai@gmail.com
💬 **Telegram:** [blacknode_dev](https://t.me/blacknode_dev)

---

## Project Overview

A-DROP is a comprehensive restaurant management system designed for restaurants, cafes, and fast-food businesses. Built with modern technologies like **Next.js 14**, **TypeScript**, and **Ant Design**, it provides complete solutions for team management, order processing, menu and inventory control, customer management, advanced analytics, and AI-powered features.

### Key Features

- Full team and staff management (add, edit, delete, assign roles and permissions)
- Real-time order and table management
- Dynamic menu and food category management
- Inventory and stock control
- Customer CRM and loyalty programs
- Advanced analytics and dashboard reporting
- Full Persian language and RTL support
- High security and advanced access control
- AI-powered smart customer chat and data analytics

### Project Structure

```
A-DROP/
├── admin-panel/           # Restaurant admin dashboard
├── customer-app/          # Customer-facing application
├── superadmin-panel/      # Super admin interface
└── website/               # Marketing website
```

### Quick Start

1. Clone the repository:
	```bash
	git clone https://github.com/adrop-app/adrop.git
	cd A-DROP/admin-panel
	```
2. Install dependencies:
	```bash
	npm install
	```
3. Set environment variables:
	```env
	DATABASE_URL="..."
	NEXTAUTH_SECRET="..."
	NEXTAUTH_URL="http://localhost:3000"
	```
4. Run database migrations:
	```bash
	npx prisma migrate dev
	```
5. Start development server:
	```bash
	npm run dev
	```

### Technical Highlights

- **Next.js 14** and **TypeScript** for fast, secure development
- **Ant Design** and **TailwindCSS** for modern, responsive UI
- **Prisma ORM** for database management
- **Zustand** for state management
- **Full mobile and PWA support**
- **High security with role-based authentication and access control**

### System Requirements

- Node.js: 18.18+ (recommended LTS 20.x)
- npm: 9+ (or pnpm/yarn if you prefer)
- PowerShell (Windows) with script execution enabled for dev scripts
- Git
- SQLite (dev, auto-managed by Prisma) or PostgreSQL (production)

### Tech Stack & Versions

- Admin Panel:
	- Next.js: 14.2.15
	- React / React DOM: 18.3.1
	- Ant Design: 5.22.x
	- Prisma: 6.13.x (CLI) / @prisma/client 6.14.x
	- TypeScript: 5.6.x
	- TailwindCSS: 3.4.x
	- State: Zustand 4.5.x, SWR/React Query
	- Auth: next-auth 4.24.x
	- Charts: chart.js, recharts, @ant-design/plots

- Customer App:
	- Next.js: 14.2.5
	- React / React DOM: 18.2.0
	- Ant Design: 5.19.0
	- TypeScript: 5.4.x
	- TailwindCSS: 3.4.x with RTL plugin
	- State: Zustand 5.x

Optional AI runtime:
- Ollama (local LLM) — optional; the system falls back to a built-in Simple AI engine.

---

## Applications Overview (Monorepo)

- admin-panel: Full-featured management dashboard for staff, menu, orders, inventory, analytics, security, and AI.
- customer-app: Customer-facing ordering and reservation app (runs on a separate port).
- superadmin-panel: Global admin shell (scaffold).
- website: Marketing site (scaffold).

---

## Setup: Admin Panel (Windows PowerShell)

1) Install dependencies

```powershell
cd E:\project\A-DROP\admin-panel
npm install
```

2) Environment file

Create `admin-panel/.env.local` with at least:

```env
# Development (SQLite by default)
DATABASE_URL="file:./dev.db"

# NextAuth (change in production)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-change-me"

# AI (optional)
AI_PROVIDER="ollama"           # or "simple" to force fallback
OLLAMA_URL="http://127.0.0.1:11434"
```

3) Database

```powershell
npx prisma migrate dev
npx prisma db push # optional sync
npm run db:seed
npm run db:seed-permissions
# Prisma Studio (optional)
npx prisma studio
```

4) Run the app

```powershell
# Standard dev
npm run dev

# Dev with AI helper scripts (starts Ollama if available)
npm run ai:start
```

App runs on http://localhost:3000

---

## Setup: Customer App

1) Install dependencies

```powershell
cd E:\project\A-DROP\customer-app
npm install
```

2) Environment file

Create `customer-app/.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:3000" # Admin API base
```

3) Run

```powershell
npm run dev        # runs on http://localhost:3300
```

You can also use the VS Code task named "customer-app: dev" to start it.

---

## Feature Map (Admin Panel)

- AI Training Hub: Smart Chat, Multilingual, Analytics, Smart Customer, Knowledge Base, Settings
- Orders: Real-time order board, kitchen display integration
- Menu: Categories, items, pricing, availability
- Inventory: Stock levels, alerts
- Tables & Reservations: Table map, booking, check availability
- Customers & Loyalty: Profiles, points, tiers
- Marketing: Coupons, campaigns, surveys
- Security: Users, roles, permissions, 2FA
- Staff/Team Management: Members, scheduling, performance
- Reports & Analytics: Sales, operations, staff performance

## Feature Map (Customer App)

- Browse menu with filters and categories
- Cart and checkout; order submission to Admin API
- Orders and live tracking
- Table reservation with calendar and availability
- Profile, addresses, order history
- Loyalty points and rewards
- Support tickets and chat
- AI assistant for FAQs (menu, hours, address, reservations)

For full details, see `customer-app/CUSTOMER-APP-SPEC.md`.

---

## Environment Variables (Summary)

Admin Panel (`admin-panel/.env.local`):

```env
DATABASE_URL="file:./dev.db"         # Dev (SQLite) — use PostgreSQL in prod
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-change-me"

# Optional AI
AI_PROVIDER="ollama"                 # or simple
OLLAMA_URL="http://127.0.0.1:11434"
```

Customer App (`customer-app/.env.local`):

```env
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

Production (example):

```env
DATABASE_URL="postgresql://user:pass@host:5432/adrop?schema=public"
NEXTAUTH_URL="https://admin.yourdomain.com"
NEXTAUTH_SECRET="<long-random-string>"
```

---

## AI Setup (Optional)

- Install and run Ollama locally (Windows supported). You can use scripts:
	- `npm run ai:setup` — initial setup
	- `npm run ai:check` — health check
	- `npm run ai:start` — starts server with AI helpers
- If Ollama is not available, the API uses a built-in Simple AI engine to answer common questions using your Knowledge Base and Menu context.

---

## Troubleshooting

1) net::ERR_CONNECTION_CLOSED

- Ensure the server is running on the expected port (admin: 3000, customer: 3300).
- Try http instead of https locally: http://localhost:3000
- Windows Firewall/Antivirus: allow Node.js/Next.js; temporarily disable and test.
- Corporate proxy/VPN: configure NO_PROXY for localhost; or set `NEXT_PUBLIC_API_URL` to `http://127.0.0.1:3000`.
- Port conflicts: find and kill process using the port:
	```powershell
	netstat -ano | findstr :3000
	taskkill /PID <pid> /F
	```
- If the browser shows the error intermittently, hard-refresh (Ctrl+F5) and clear cache.

2) PowerShell scripts blocked

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

3) Prisma migration issues

- Regenerate client: `npx prisma generate`
- Reset dev DB: `npm run db:reset`
- Ensure `DATABASE_URL` is valid.

4) Env not loading

- Use `.env.local` in the app root (admin-panel or customer-app) and restart dev server.

5) CORS/API base URL (customer-app)

- Make sure `NEXT_PUBLIC_API_URL` points to the admin-panel origin.

---

## FAQ

- Does it work without AI? Yes — all core features work. AI adds smart chat and analytics.
- Can I use PostgreSQL in dev? Yes — set `DATABASE_URL` accordingly and run migrations.
- How do I run both apps? Start admin on 3000, customer on 3300 in two terminals.
- Is Persian RTL supported? Yes, with full RTL UI and Persian date support.

---

## Deployment (Docker, Production)

We provide a `docker-compose.yml` for production-like setups (PostgreSQL + Redis + Admin Panel, optional Nginx):

1) Create a `.env` next to `docker-compose.yml` with at least:

```env
DATABASE_PASSWORD=strong_db_password
REDIS_PASSWORD=strong_redis_password
NEXTAUTH_SECRET=<long-random-string>
```

2) Start core services (admin, db, redis):

```powershell
docker compose up -d postgres redis admin-panel
```

Admin panel will be available at http://localhost:3000

3) Optional: start customer app and nginx reverse proxy profiles when ready:

```powershell
docker compose --profile customer up -d customer-app
docker compose --profile production up -d nginx
```

Edit `nginx/nginx.conf` and SSL files under `nginx/ssl` for custom domains and HTTPS.

Database URL used inside containers:

```
postgresql://adrop_user:${DATABASE_PASSWORD}@postgres:5432/adrop_db
```

Redis URL inside containers:

```
redis://:${REDIS_PASSWORD}@redis:6379
```

Note: For VMs/cloud, expose ports or place behind a load balancer and set `NEXTAUTH_URL` to your public admin URL.

---

### Support & Contact

For questions and support:
- 📧 Email: adrop.app.ai@gmail.com
- 💬 Telegram: [blacknode_dev](https://t.me/blacknode_dev)

---

**Built with ❤️ by the A-DROP Team**

---

# 🍕 سیستم مدیریت رستوران A-DROP

---

## اطلاعات ریپوزیتوری و ارتباط

🔗 **آدرس ریپوزیتوری:** [https://github.com/adrop-app/adrop.git](https://github.com/adrop-app/adrop.git)
👤 **یوزرنیم گیت‌هاب:** adrop-app
📧 **ایمیل:** adrop.app.ai@gmail.com
💬 **تلگرام:** [blacknode_dev](https://t.me/blacknode_dev)

---

## معرفی پروژه

سیستم مدیریت رستوران A-DROP یک راهکار جامع برای مدیریت رستوران‌ها، کافی‌شاپ‌ها و فست‌فودهاست که با استفاده از تکنولوژی‌های مدرن مانند **Next.js 14**، **TypeScript** و **Ant Design** توسعه یافته است. این سیستم امکانات کامل مدیریت تیم، سفارشات، منو، موجودی، مشتریان، گزارشات و هوش مصنوعی را در اختیار شما قرار می‌دهد.

### امکانات کلیدی

- مدیریت کامل تیم و پرسنل (افزودن، ویرایش، حذف، تعیین نقش و دسترسی)
- مدیریت سفارشات و میزها به صورت لحظه‌ای
- مدیریت منو و دسته‌بندی غذاها
- مدیریت موجودی و انبار
- مدیریت مشتریان و باشگاه وفاداری
- گزارشات و داشبورد تحلیلی پیشرفته
- پشتیبانی کامل از زبان فارسی و راست‌چین
- امنیت بالا و کنترل دسترسی پیشرفته
- هوش مصنوعی برای پاسخگویی هوشمند به مشتریان و تحلیل داده‌ها

### ساختار پروژه

```
A-DROP/
├── admin-panel/           # پنل مدیریت رستوران
├── customer-app/          # اپلیکیشن مشتریان
├── superadmin-panel/      # پنل سوپرادمین
└── website/               # وبسایت معرفی
```

### راه‌اندازی سریع

1. کلون کردن ریپوزیتوری:
	```bash
	git clone https://github.com/adrop-app/adrop.git
	cd A-DROP/admin-panel
	```
2. نصب وابستگی‌ها:
	```bash
	npm install
	```
3. تنظیم متغیرهای محیطی:
	```env
	DATABASE_URL="..."
	NEXTAUTH_SECRET="..."
	NEXTAUTH_URL="http://localhost:3000"
	```
4. اجرای مهاجرت دیتابیس:
	```bash
	npx prisma migrate dev
	```
5. راه‌اندازی سرور توسعه:
	```bash
	npm run dev
	```

### ویژگی‌های فنی

- **Next.js 14** و **TypeScript** برای توسعه سریع و امن
- **Ant Design** و **TailwindCSS** برای رابط کاربری مدرن و واکنش‌گرا
- **Prisma ORM** برای مدیریت دیتابیس
- **Zustand** برای مدیریت وضعیت
- **پشتیبانی کامل از موبایل و PWA**
- **امنیت بالا با احراز هویت و کنترل دسترسی نقش‌محور**

### پیش‌نیازها

- Node.js: نسخه 18.18 یا جدیدتر (LTS 20 پیشنهادی)
- npm 9 به بالا
- PowerShell در ویندوز (اجازه اجرای اسکریپت‌ها)
- Git
- دیتابیس: SQLite برای توسعه، PostgreSQL برای تولید

### نسخه‌ها و تکنولوژی‌ها

- پنل ادمین:
	- Next.js 14.2.15
	- React 18.3.1
	- Ant Design 5.22.x
	- Prisma 6.13.x / @prisma/client 6.14.x
	- TypeScript 5.6.x
	- TailwindCSS 3.4.x
	- Zustand 4.5.x، React Query/SWR
	- next-auth 4.24.x

- اپلیکیشن کاربر:
	- Next.js 14.2.5
	- React 18.2.0
	- Ant Design 5.19.0
	- TypeScript 5.4.x
	- TailwindCSS 3.4.x + RTL
	- Zustand 5.x

هوش مصنوعی (اختیاری):
- Ollama (محلی) — در صورت عدم دسترسی، موتور ساده داخلی فعال است.

---

## راه‌اندازی پنل ادمین (Windows)

1) نصب پکیج‌ها

```powershell
cd E:\project\A-DROP\admin-panel
npm install
```

2) متغیرهای محیطی (`.env.local`)

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-change-me"
AI_PROVIDER="ollama"
OLLAMA_URL="http://127.0.0.1:11434"
```

3) دیتابیس

```powershell
npx prisma migrate dev
npm run db:seed
npm run db:seed-permissions
```

4) اجرا

```powershell
npm run dev
# یا
npm run ai:start
```

---

## راه‌اندازی اپلیکیشن کاربر

1) نصب

```powershell
cd E:\project\A-DROP\customer-app
npm install
```

2) متغیرها

```env
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

3) اجرا

```powershell
npm run dev   # روی پورت 3300
```

---

## نقشه امکانات

- پنل ادمین: سفارشات زنده، منو و دسته‌بندی، موجودی، میز و رزرو، مشتری و وفاداری، مارکتینگ، امنیت و نقش‌ها، مدیریت تیم، گزارش‌ها، هوش مصنوعی
- اپ کاربر: مرور منو، سبد و پرداخت، پیگیری سفارش، رزرو میز، پروفایل و آدرس‌ها، امتیاز وفاداری، پشتیبانی، دستیار هوشمند

برای جزئیات کامل به `customer-app/CUSTOMER-APP-SPEC.md` مراجعه کنید.

---

## راه‌اندازی هوش مصنوعی (اختیاری)

- اسکریپت‌ها:
	- `npm run ai:setup` — نصب و آماده‌سازی
	- `npm run ai:check` — بررسی وضعیت
	- `npm run ai:start` — اجرای توسعه با AI
- در صورت عدم اجرای Ollama، سیستم از موتور ساده داخلی استفاده می‌کند.

---

## رفع اشکال (Troubleshooting)

1) خطای net::ERR_CONNECTION_CLOSED

- مطمئن شوید سرور روی پورت صحیح روشن است (ادمین 3000، کاربر 3300).
- از http به‌جای https در لوکال استفاده کنید: http://localhost:3000
- فایروال/آنتی‌ویروس ویندوز: اجازه دسترسی به Node.js/Next.js را بدهید.
- پروکسی/VPN سازمانی: مقدار `NEXT_PUBLIC_API_URL` را `http://127.0.0.1:3000` بگذارید یا `NO_PROXY` را تنظیم کنید.
- تداخل پورت: پردازش اشغال‌کننده پورت را ببندید:
	```powershell
	netstat -ano | findstr :3000
	taskkill /PID <pid> /F
	```
- رفرش سخت مرورگر (Ctrl+F5) و پاک کردن کش.

2) خطاهای Prisma
- `npx prisma generate` و سپس `npm run db:reset`

3) اسکریپت‌های PowerShell مسدود است
- اجرای: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

### پشتیبانی و ارتباط

برای سوالات و پشتیبانی:
- 📧 ایمیل: adrop.app.ai@gmail.com
- 💬 تلگرام: [blacknode_dev](https://t.me/blacknode_dev)

---

**ساخته شده با ❤️ توسط تیم A-DROP**

---

