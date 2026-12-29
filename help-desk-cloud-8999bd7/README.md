# Help Desk Cloud — دعم كلاود

Bilingual (Arabic / English) support desk: marketing site, admin dashboard, support agent
phone app and customer portal. Node 22 + `node:sqlite`, no dependencies.

نظام دعم فني كامل بالعربي والإنجليزي: موقع تعريفي، لوحة تحكم للإدارة، تطبيق موظف الدعم وبوابة
العميل — Node 22 وSQLite، بدون أي حزم خارجية.

## التشغيل / Run

```bash
node server.js            # http://localhost:3000
PORT=3200 node server.js  # any port
```

The SQLite database is created and seeded on first run (`data/helpdesk.db`), with 260 tickets,
6 agents, 24 customers, 86 knowledge-base articles, macros, automations and CSAT ratings.

## حسابات الدخول / Demo accounts

| الدور | البريد | كلمة المرور | بعد الدخول |
| --- | --- | --- | --- |
| مديرة الدعم / Support manager | admin@daamcloud.app | admin1234 | /app |
| موظف دعم / Support agent | agent@daamcloud.app | agent1234 | /m/agent |
| عميل / Customer | client@daamcloud.app | client1234 | /m/client |

Quick links: `/login/demo/admin`, `/login/demo/agent`, `/login/demo/client`.

## اللغة / Language

- One dictionary module (`src/i18n.js`) with two complete tables behind a single `t()` helper:
  landing, login, every dashboard page, tables, filters, empty states, flash and validation
  messages, chart legends and tooltips, the delete dialog and both phone apps.
- The «English / عربي» pill is a real switch (`/lang/en`, `/lang/ar`) that writes a cookie and
  returns to the page you were on; `?lang=en` works and persists too.
- Numbers, dates and currency format per language; seeded record values (agents, customers,
  companies, cities, ticket subjects, article titles, macro bodies, automation rules) are
  translated as well, so the English view has no Arabic left.
- `<html lang dir>` flips and the layout mirrors through CSS logical properties: sidebar side,
  icon side, table column order, form order, drawer direction.

## CRUD

| ما يمكن إضافته | المسار | الحذف |
| --- | --- | --- |
| التذاكر (السجل الأساسي) + أول رسالة | `POST /app/tickets` | `POST /app/tickets/:id/delete` (cascades replies and CSAT) |
| الردود داخل التذكرة | `POST /app/tickets/:id/reply` | — |
| الحسابات والصلاحيات | `POST /app/admin/users` | `POST /app/admin/users/:id/delete` |
| تذكرة من بوابة العميل | `POST /m/client/ticket` | — |
| رد من تطبيق الموظف | `POST /m/agent/reply` | — |

Every destructive action opens a confirmation dialog first. An admin cannot delete the account
they are signed in with, and the last admin cannot be deleted. New accounts sign in immediately.

## الشاشات / Routes

| المسار | الشاشة |
| --- | --- |
| `/` | الصفحة الرئيسية — hero، مؤشرات، الإمكانيات، القنوات، قاعدة المعرفة، الأنظمة، تواصل |
| `/login` | تسجيل الدخول |
| `/app` | لوحة التحكم — مؤشرات، حجم التذاكر، الفئات، التزام الاتفاقيات، أحدث التذاكر |
| `/app/inbox` | صندوق التذاكر — فلترة + فتح تذكرة + حذف |
| `/app/ticket?id=` | التذكرة — المحادثة، الرد، بيانات التذكرة وملف العميل |
| `/app/customers` | العملاء |
| `/app/team` | الفريق |
| `/app/sla` | اتفاقيات الخدمة |
| `/app/knowledge` | قاعدة المعرفة |
| `/app/macros` | الردود الجاهزة |
| `/app/automation` | الأتمتة |
| `/app/csat` | رضا العملاء |
| `/app/reports` | التقارير |
| `/app/admin` | الإدارة — الإعدادات والحسابات |
| `/m/agent` | تطبيق موظف الدعم (+ `/m/agent/account`) |
| `/m/client` | بوابة العميل (+ `/m/client/account`) |

## التصميم / Design

- Palette: navy `#1e2a78` with a violet accent `#6d28d9`; one spacing and type scale.
- One logo lockup (inline SVG mark + wordmark) in the site header, the sidebar, the login card and
  both phone apps. Favicon kept.
- Inline SVG icons only, no emoji, fonts and photos local, no external requests.
- Responsive: 375 / 768 / 1280 / 1920 verified; tables become stacked cards on phones, the sidebar
  becomes a drawer, the phone apps are built for 390.

## الفحص واللقطات / Audits

```bash
bash scripts/audit.sh        # every route for every role, both languages, plus the write paths
bash scripts/screenshot.sh   # 35 screenshots into docs/screenshots (needs a server on :3200)
```
