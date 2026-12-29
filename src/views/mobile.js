import { esc, icon, doc, BRAND } from './layout.js';
import { num, pct, arShortDate } from '../format.js';

const STCHIP = { 'مفتوح': 'amber', 'قيد الرد': 'navy', 'بانتظار العميل': 'grey', 'محلول': 'green', 'مغلق': 'grey' };
const PRCHIP = { 'عاجل': 'red', 'مرتفع': 'amber', 'عادي': 'navy', 'منخفض': 'grey' };

export function agentApp({ user, mine, stats, macros, flash, tab = 'queue' }) {
  const body = `<div class="mobile-stage"><div class="device"><div class="device-screen">
  <div class="m-head">
    <div class="t">صندوق تذاكري</div>
    <div class="s">${esc(user.name)} · ${esc(user.job_title)}</div>
  </div>
  <div class="m-body">
    ${flash ? `<div class="m-note">${esc(flash)}</div>` : ''}
    <div class="m-kpis">
      <div class="m-kpi"><b>${num(stats.open)}</b><span>مفتوحة</span></div>
      <div class="m-kpi"><b>${num(stats.today)}</b><span>اليوم</span></div>
      <div class="m-kpi"><b>${stats.csat ? pct(stats.csat) : '—'}</b><span>رضا</span></div>
    </div>
    <div class="m-list-title">تذاكر تحتاج ردك (${num(mine.length)})</div>
    ${mine.map((t) => `<div class="m-row">
      <img src="/img/${esc(t.customer_photo)}" alt="${esc(t.customer)}" />
      <div class="grow"><b>${esc(t.subject)}</b><span>${esc(t.customer)} · ${esc(t.ref)} · ${arShortDate(t.created_at)}</span></div>
      <span class="chip ${PRCHIP[t.priority] || 'grey'}">${esc(t.priority)}</span>
    </div>`).join('')}
    <div class="m-list-title">ردود جاهزة</div>
    ${macros.map((m) => `<div class="m-row plain"><div class="grow"><b>${esc(m.title)}</b><span>${esc(m.category)} · ${num(m.uses)} استخدام</span></div></div>`).join('')}
    <form class="m-form" method="post" action="/m/agent/reply">
      <label>رد سريع على أول تذكرة
        <textarea name="body" placeholder="اكتب ردك..."></textarea>
      </label>
      <button class="m-btn" type="submit">إرسال الرد</button>
      <button class="m-btn outline" type="submit" name="close" value="1">إرسال وإغلاق</button>
    </form>
  </div>
  <nav class="m-tabs">
    <a href="/m/agent" class="on">${icon('inbox', 15)}<br>الصندوق</a>
    <a href="/app">${icon('chart', 15)}<br>اللوحة</a>
    <a href="/logout">${icon('user', 15)}<br>خروج</a>
  </nav>
</div></div></div>`;
  return doc({ title: `تطبيق الموظف · ${BRAND}`, description: 'تطبيق موظف الدعم', body });
}

export function clientApp({ user, mine, stats, articles, flash }) {
  const body = `<div class="mobile-stage"><div class="device"><div class="device-screen">
  <div class="m-head">
    <div class="t">بوابة العميل</div>
    <div class="s">${esc(user.name)} · ${esc(user.job_title)}</div>
  </div>
  <div class="m-body">
    ${flash ? `<div class="m-note">${esc(flash)}</div>` : ''}
    <div class="m-kpis">
      <div class="m-kpi"><b>${num(stats.open)}</b><span>مفتوحة</span></div>
      <div class="m-kpi"><b>${num(stats.resolved)}</b><span>محلولة</span></div>
      <div class="m-kpi"><b>${num(stats.articles)}</b><span>مقال</span></div>
    </div>
    <div class="m-list-title">تذاكري</div>
    ${mine.map((t) => `<div class="m-row">
      <img src="/img/${esc(t.agent_photo || 'cat-kb.jpg')}" alt="${esc(t.agent_name || 'فريق الدعم')}" />
      <div class="grow"><b>${esc(t.subject)}</b><span>${esc(t.ref)} · ${esc(t.agent_name || 'بانتظار الإسناد')} · ${arShortDate(t.created_at)}</span></div>
      <span class="chip ${STCHIP[t.status] || 'grey'}">${esc(t.status)}</span>
    </div>`).join('')}
    <div class="m-list-title">مقالات قد تساعدك</div>
    ${articles.map((a) => `<div class="m-row plain"><div class="grow"><b>${esc(a.title)}</b><span>${esc(a.category)} · ${num(a.views)} قراءة</span></div></div>`).join('')}
    <form class="m-form" method="post" action="/m/client/ticket">
      <label>موضوع التذكرة الجديدة
        <input name="subject" placeholder="اكتب مشكلتك باختصار" required />
      </label>
      <label>النوع
        <select name="category"><option>مشكلة دخول</option><option>استفسار دفع</option><option>خطأ بالتطبيق</option><option>أخرى</option></select>
      </label>
      <button class="m-btn" type="submit">افتح تذكرة</button>
    </form>
  </div>
  <nav class="m-tabs">
    <a href="/m/client" class="on">${icon('ticket', 15)}<br>تذاكري</a>
    <a href="/">${icon('book', 15)}<br>المعرفة</a>
    <a href="/logout">${icon('user', 15)}<br>خروج</a>
  </nav>
</div></div></div>`;
  return doc({ title: `بوابة العميل · ${BRAND}`, description: 'بوابة العميل', body });
}
