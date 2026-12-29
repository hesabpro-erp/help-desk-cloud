import { esc, icon, adminShell } from './layout.js';
import { num, pct, arShortDate, arDay } from '../format.js';

const CHIP = { 'عاجل': 'red', 'مرتفع': 'amber', 'عادي': 'navy', 'منخفض': 'grey' };
const STCHIP = { 'مفتوح': 'amber', 'قيد الرد': 'navy', 'بانتظار العميل': 'grey', 'محلول': 'green', 'مغلق': 'grey' };
const chip = (text, kind) => `<span class="chip ${kind || ''}">${esc(text)}</span>`;
const stChip = (s) => chip(s, STCHIP[s] || 'grey');
const prChip = (p) => chip(p, CHIP[p] || 'grey');

function kpiCard(label, value, hint, cls = '') {
  return `<div class="kpi"><div class="l">${esc(label)}</div><div class="v">${value}</div><div class="hint ${cls}">${esc(hint)}</div></div>`;
}

function barChart(series, alt = false) {
  const max = Math.max(...series.map((d) => d.created), 1);
  return `<div class="chart">${series.map((d, i) => `<div class="col" title="${d.created}">
    <div class="bar${alt && i % 2 ? ' bar-alt' : ''}" style="height:${Math.max(6, Math.round((d.created / max) * 100))}%"></div>
    <div class="cap">${arShortDate(d.day)}</div></div>`).join('')}</div>`;
}

export function dashboardPage({ user, kpis, series, stats, activity, recent, sla, flash }) {
  const total = activity.cats.reduce((a, c) => a + c.n, 0) || 1;
  const content = `
  <div class="kpi-grid three">
    ${kpiCard('تذكرة مفتوحة', num(kpis.open), `${num(stats.urgent)} عاجلة تحتاج رد`)}
    ${kpiCard('وقت أول رد', `${num(kpis.first_response)} د`, 'متوسط آخر ٩٠ يومًا', 'up')}
    ${kpiCard('رضا العملاء', pct(kpis.csat), `${num(stats.resolved)} تذكرة محلولة`)}
  </div>

  <div class="split-2-1">
    <section class="card">
      <div class="card-head"><h3>الأداء خلال ١٤ يوم</h3><span class="muted">تذاكر جديدة ومغلقة</span></div>
      <div class="card-body">${barChart(series, true)}</div>
    </section>
    <section class="card">
      <div class="card-head"><h3>حالة الصندوق</h3><span class="muted">الآن</span></div>
      <div class="card-body">
        <div class="stat-line"><span>مفتوحة بانتظار أول رد</span><b>${num(stats.open)}</b></div>
        <div class="stat-line"><span>قيد الرد</span><b>${num(stats.replying)}</b></div>
        <div class="stat-line"><span>بانتظار العميل</span><b>${num(stats.waiting)}</b></div>
        <div class="stat-line"><span>محلولة</span><b>${num(stats.resolved)}</b></div>
        <div class="stat-line"><span>التزام اتفاقية الخدمة</span><b>${pct(Math.round(sla.reduce((a, s) => a + s.compliance, 0) / sla.length))}</b></div>
      </div>
    </section>
  </div>

  <div class="split-2-1">
    <section class="card">
      <div class="card-head"><h3>آخر النشاط</h3><a class="muted" href="/app/inbox">كل التذاكر</a></div>
      ${activity.cats.map((c) => {
        const row = recent.find((r) => r.category === c.category) || recent[0];
        return `<div class="activity-row">
          <img class="thumb" src="/img/${esc(row.photo)}" alt="${esc(c.category)}" />
          <div class="grow"><div class="name">${esc(c.category)}</div><div class="meta">${num(c.n)} تذكرة · ${num(c.urgent)} عاجلة · ${num(c.replying)} قيد الرد</div></div>
          ${chip(c.urgent ? 'عاجلة' : c.replying ? 'قيد الرد' : 'للمطورين', c.urgent ? 'red' : 'navy')}
          <a class="btn btn-sm btn-outline" href="/app/inbox?category=${encodeURIComponent(c.category)}">عرض</a>
        </div>`;
      }).join('')}
      <div class="activity-row">
        <img class="thumb" src="/img/cat-kb.jpg" alt="قاعدة المعرفة" />
        <div class="grow"><div class="name">مقالات المساعدة</div><div class="meta">${num(activity.articles)} مقال منشور · ${num(kpis.articles)} ظاهر للعملاء</div></div>
        ${chip('قاعدة المعرفة', 'grey')}
        <a class="btn btn-sm btn-outline" href="/app/knowledge">عرض</a>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h3>تذاكر تحتاج رد</h3><span class="muted">${num(stats.open + stats.replying)}</span></div>
      ${recent.slice(0, 5).map((t) => `<div class="queue-row">
        <img src="/img/${esc(t.customer_photo)}" alt="${esc(t.customer)}" />
        <div class="who"><b>${esc(t.subject)}</b><div class="meta">${esc(t.customer)} · ${esc(t.ref)} · ${esc(t.channel)}</div></div>
        ${prChip(t.priority)}
      </div>`).join('')}
    </section>
  </div>`;
  return adminShell({ user, title: 'البوابة', active: '/app', content, flash });
}

export function inboxPage({ user, rows, stats, opts, filters }) {
  const sel = rows[0];
  const qs = (k, v) => {
    const p = new URLSearchParams({ ...filters });
    if (v) p.set(k, v); else p.delete(k);
    const s = p.toString();
    return `/app/inbox${s ? '?' + s : ''}`;
  };
  const content = `
  <div class="stage-row">
    <div class="stage"><span class="n">${num(stats.open)}</span><span class="l">مفتوح</span></div>
    <div class="stage"><span class="n">${num(stats.replying)}</span><span class="l">قيد الرد</span></div>
    <div class="stage"><span class="n">${num(stats.waiting)}</span><span class="l">بانتظار العميل</span></div>
    <div class="stage"><span class="n">${num(stats.resolved)}</span><span class="l">محلول</span></div>
    <div class="stage"><span class="n">${num(stats.urgent)}</span><span class="l">عاجل مفتوح</span></div>
  </div>

  <div class="card"><div class="card-body">
    <form class="filter-bar" method="get" action="/app/inbox">
      <input name="q" value="${esc(filters.q)}" placeholder="ابحث برقم التذكرة أو الموضوع أو اسم العميل" />
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
      <select name="category"><option value="">كل الأنواع</option>${opts.categories.map((s) => `<option${filters.category === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
      <select name="priority"><option value="">كل الأولويات</option>${opts.priorities.map((s) => `<option${filters.priority === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
      <button class="btn" type="submit">تصفية</button>
      <a class="btn btn-outline" href="/app/inbox">إعادة ضبط</a>
    </form>
  </div></div>

  <div class="inbox">
    <section class="card">
      <div class="card-head"><h3>صندوق الوارد</h3><span class="muted">${num(rows.length)} تذكرة</span></div>
      ${rows.slice(0, 14).map((t, i) => `<div class="queue-row"${i === 0 ? ' style="background:#fbfbff"' : ''}>
        <img src="/img/${esc(t.customer_photo)}" alt="${esc(t.customer)}" />
        <div class="who">
          <b>${esc(t.subject)}</b>
          <div class="meta">${esc(t.customer)} · ${esc(t.company)} · ${esc(t.ref)} · ${esc(t.channel)}</div>
        </div>
        ${prChip(t.priority)} ${stChip(t.status)}
        <span class="cell-muted">${esc(t.agent_name || 'بدون إسناد')}</span>
      </div>`).join('')}
    </section>

    <aside class="card">
      <div class="card-head"><h3>تفاصيل التذكرة</h3>${sel ? stChip(sel.status) : ''}</div>
      ${sel ? `<div class="card-body" style="display:flex;flex-direction:column;gap:12px">
        <div class="who-cell"><img src="/img/${esc(sel.customer_photo)}" alt="${esc(sel.customer)}" />
          <div><b>${esc(sel.customer)}</b><span>${esc(sel.company)} · ${esc(sel.tier)}</span></div></div>
        <div><div class="cell-strong">${esc(sel.subject)}</div>
          <div class="cell-muted">${esc(sel.ref)} · ${esc(sel.category)} · ${esc(sel.channel)} · ${arDay(sel.created_at)} ${arShortDate(sel.created_at)}</div></div>
        <div class="stat-line"><span>المسؤول</span><b>${esc(sel.agent_name || 'بدون إسناد')}</b></div>
        <div class="stat-line"><span>وقت أول رد</span><b>${sel.first_response_min != null ? num(sel.first_response_min) + ' د' : 'لم يُرد بعد'}</b></div>
        <div class="stat-line"><span>الأولوية</span><b>${esc(sel.priority)}</b></div>
        <a class="btn btn-cta btn-block" href="/app/ticket?id=${sel.id}">افتح التذكرة</a>
      </div>` : '<div class="card-body cell-muted">لا توجد تذاكر مطابقة.</div>'}
    </aside>
  </div>`;
  return adminShell({ user, title: 'صندوق الوارد', active: '/app/inbox', content });
}

export function ticketPage({ user, t }) {
  const content = `
  <div class="split-2-1">
    <section class="card">
      <div class="card-head"><h3>${esc(t.ref)} · ${esc(t.subject)}</h3>${stChip(t.status)}</div>
      <div class="card-body" style="display:flex;flex-direction:column;gap:10px">
        ${t.messages.length ? t.messages.map((m) => `<div class="msg-row${m.side === 'فريق' ? ' firm' : ''}">
          <div class="meta">${esc(m.author)} · ${m.side} · ${arShortDate(m.created_at)}</div>
          <div class="body">${esc(m.body)}</div>
        </div>`).join('') : '<div class="cell-muted">لا توجد رسائل محفوظة على هذه التذكرة.</div>'}
        <form class="form-stack" method="post" action="/app/ticket/reply" style="margin-top:6px">
          <input type="hidden" name="id" value="${t.id}" />
          <div class="field"><label for="reply">رد جديد</label><textarea id="reply" name="body" placeholder="اكتب الرد للعميل..."></textarea></div>
          <div style="display:flex;gap:9px"><button class="btn btn-cta" type="submit">إرسال الرد</button>
          <button class="btn btn-outline" type="submit" name="close" value="1">إرسال وإغلاق</button></div>
        </form>
      </div>
    </section>
    <aside class="card">
      <div class="card-head"><h3>بيانات التذكرة</h3><span class="muted">${esc(t.channel)}</span></div>
      <div class="card-body" style="display:flex;flex-direction:column;gap:10px">
        <div class="who-cell"><img src="/img/${esc(t.customer_photo)}" alt="${esc(t.customer)}" />
          <div><b>${esc(t.customer)}</b><span>${esc(t.company)}</span></div></div>
        <div class="stat-line"><span>البريد</span><b>${esc(t.customer_email)}</b></div>
        <div class="stat-line"><span>المدينة</span><b>${esc(t.city)}</b></div>
        <div class="stat-line"><span>الباقة</span><b>${esc(t.tier)}</b></div>
        <div class="stat-line"><span>النوع</span><b>${esc(t.category)}</b></div>
        <div class="stat-line"><span>الأولوية</span><b>${esc(t.priority)}</b></div>
        <div class="stat-line"><span>المسؤول</span><b>${esc(t.agent_name || 'بدون إسناد')}</b></div>
        <div class="stat-line"><span>أول رد</span><b>${t.first_response_min != null ? num(t.first_response_min) + ' د' : '—'}</b></div>
        <div class="stat-line"><span>تاريخ الفتح</span><b>${arShortDate(t.created_at)}</b></div>
      </div>
    </aside>
  </div>`;
  return adminShell({ user, title: `تذكرة ${t.ref}`, active: '/app/inbox', content });
}

export function slaPage({ user, rows, stats }) {
  const content = `
  <div class="kpi-grid">
    ${kpiCard('التزام الاتفاقية', pct(Math.round(rows.reduce((a, r) => a + r.compliance, 0) / rows.length)), 'لكل الأولويات', 'up')}
    ${kpiCard('تجاوزات هذا الشهر', num(rows.reduce((a, r) => a + r.breaches, 0)), 'أول رد أو حل')}
    ${kpiCard('أسرع أولوية', '١٥ د', 'للأولوية العاجلة')}
    ${kpiCard('أطول مدة حل', '٧٢ س', 'للأولوية المنخفضة')}
  </div>
  <section class="card">
    <div class="card-head"><h3>اتفاقيات الخدمة حسب الأولوية</h3><span class="muted">تُطبَّق تلقائيًا على كل تذكرة</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>الأولوية</th><th>وقت أول رد</th><th>وقت الحل</th><th>تجاوزات</th><th>الالتزام</th><th>الحالة</th></tr></thead>
      <tbody>${rows.map((r) => `<tr>
        <td>${prChip(r.priority)}</td><td>${num(r.first_response_min)} دقيقة</td><td>${num(r.resolution_hours)} ساعة</td>
        <td>${num(r.breaches)}</td>
        <td><div style="display:flex;align-items:center;gap:8px"><div class="progress" style="width:90px"><i style="width:${r.compliance}%"></i></div><span class="cell-strong">${r.compliance}%</span></div></td>
        <td>${chip(r.compliance >= 95 ? 'مطابق' : 'يحتاج متابعة', r.compliance >= 95 ? 'green' : 'amber')}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </section>
  <div class="grid-2">
    <section class="card"><div class="card-head"><h3>تذاكر اقتربت من التجاوز</h3></div>
      ${stats.near.map((t) => `<div class="queue-row"><img src="/img/${esc(t.customer_photo)}" alt="${esc(t.customer)}" />
        <div class="who"><b>${esc(t.subject)}</b><div class="meta">${esc(t.ref)} · ${esc(t.priority)} · ${num(t.first_response_min || 0)} د حتى الآن</div></div>
        ${prChip(t.priority)}</div>`).join('')}
    </section>
    <section class="card"><div class="card-head"><h3>سياسة التصعيد</h3></div><div class="card-body">
      <div class="stat-line"><span>تنبيه لموظف الدعم</span><b>قبل ٥٠٪ من الوقت</b></div>
      <div class="stat-line"><span>تنبيه لقائد الفريق</span><b>قبل ٨٠٪</b></div>
      <div class="stat-line"><span>تصعيد لمدير الدعم</span><b>عند التجاوز</b></div>
      <div class="stat-line"><span>إشعار العميل</span><b>رسالة تأخير تلقائية</b></div>
    </div></section>
  </div>`;
  return adminShell({ user, title: 'اتفاقية الخدمة', active: '/app/sla', content });
}

export function knowledgePage({ user, rows, stats, filters, opts }) {
  const content = `
  <div class="kpi-grid">
    ${kpiCard('مقالات منشورة', num(stats.published), `من ${num(stats.total)} مقال`)}
    ${kpiCard('قراءات الشهر', num(stats.views), 'قاعدة المعرفة')}
    ${kpiCard('كان مفيدًا', num(stats.helpful), 'تقييم القراء')}
    ${kpiCard('تذاكر اتُجنّبت', num(Math.round(stats.views * 0.11)), 'تقدير من القراءات')}
  </div>
  <div class="card"><div class="card-body">
    <form class="filter-bar" method="get" action="/app/knowledge">
      <input name="q" value="${esc(filters.q)}" placeholder="ابحث في المقالات" />
      <select name="category"><option value="">كل الأنواع</option>${opts.categories.map((c) => `<option${filters.category === c ? ' selected' : ''}>${c}</option>`).join('')}</select>
      <select name="status"><option value="">كل الحالات</option><option${filters.status === 'منشور' ? ' selected' : ''}>منشور</option><option${filters.status === 'مسودة' ? ' selected' : ''}>مسودة</option></select>
      <button class="btn" type="submit">بحث</button>
      <a class="btn btn-outline" href="/app/knowledge">إعادة ضبط</a>
    </form>
  </div></div>
  <section class="card">
    <div class="card-head"><h3>قاعدة المعرفة</h3><span class="muted">${num(rows.length)} مقال</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>المرجع</th><th>العنوان</th><th>النوع</th><th>قراءات</th><th>مفيد</th><th>آخر تحديث</th><th>الحالة</th></tr></thead>
      <tbody>${rows.map((a) => `<tr>
        <td class="cell-muted">${esc(a.ref)}</td>
        <td class="cell-strong">${esc(a.title)}</td>
        <td>${chip(a.category, 'navy')}</td>
        <td>${num(a.views)}</td><td>${num(a.helpful)}</td>
        <td class="cell-muted">${arShortDate(a.updated_at)}</td>
        <td>${chip(a.status, a.status === 'منشور' ? 'green' : 'grey')}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </section>`;
  return adminShell({ user, title: 'قاعدة المعرفة', active: '/app/knowledge', content });
}

export function macrosPage({ user, rows }) {
  const content = `
  <div class="kpi-grid three">
    ${kpiCard('ردود جاهزة', num(rows.length), 'معتمدة من الفريق')}
    ${kpiCard('مرات الاستخدام', num(rows.reduce((a, r) => a + r.uses, 0)), 'آخر ٣٠ يومًا')}
    ${kpiCard('الأكثر استخدامًا', esc(rows[0].title), `${num(rows[0].uses)} مرة`)}
  </div>
  <div class="grid-2">
    ${rows.map((m) => `<section class="card">
      <div class="card-head"><h3>${esc(m.title)}</h3>${chip(m.category, 'navy')}</div>
      <div class="card-body"><div class="msg-row"><div class="body">${esc(m.body)}</div></div>
        <div class="stat-line" style="margin-top:8px"><span>${esc(m.owner)}</span><b>${num(m.uses)} استخدام</b></div></div>
    </section>`).join('')}
  </div>`;
  return adminShell({ user, title: 'الردود الجاهزة', active: '/app/macros', content });
}

export function automationPage({ user, rows }) {
  const content = `
  <div class="kpi-grid three">
    ${kpiCard('قواعد مفعّلة', num(rows.filter((r) => r.status === 'مفعّل').length), `من ${num(rows.length)} قاعدة`)}
    ${kpiCard('مرات التشغيل', num(rows.reduce((a, r) => a + r.runs, 0)), 'منذ الإعداد')}
    ${kpiCard('أتمتة التوزيع', pct(86), 'تذاكر أُسندت آليًا', 'up')}
  </div>
  <section class="card">
    <div class="card-head"><h3>قواعد الأتمتة</h3><span class="muted">تُنفَّذ على كل تذكرة جديدة</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>القاعدة</th><th>الشرط</th><th>الإجراء</th><th>مرات التشغيل</th><th>آخر تشغيل</th><th>الحالة</th></tr></thead>
      <tbody>${rows.map((r) => `<tr>
        <td class="cell-strong">${esc(r.name)}</td>
        <td class="cell-muted">${esc(r.trigger_text)}</td>
        <td>${esc(r.action_text)}</td>
        <td>${num(r.runs)}</td>
        <td class="cell-muted">${arShortDate(r.last_run)}</td>
        <td>${chip(r.status, r.status === 'مفعّل' ? 'green' : 'grey')}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </section>`;
  return adminShell({ user, title: 'الأتمتة', active: '/app/automation', content });
}

export function csatPage({ user, data, rows }) {
  const content = `
  <div class="kpi-grid three">
    ${kpiCard('رضا العملاء', pct(data.pct), `${num(data.good)} من ${num(data.total)} تقييم`, 'up')}
    ${kpiCard('متوسط التقييم', `${data.avg} / 5`, 'استبيان بعد الحل')}
    ${kpiCard('ردود الاستبيان', num(data.total), 'آخر ٣٠ يومًا')}
  </div>
  <div class="split-2-1">
    <section class="card">
      <div class="card-head"><h3>آخر تقييمات العملاء</h3><span class="muted">${num(data.total)} تقييم</span></div>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>التذكرة</th><th>العميل</th><th>الموظف</th><th>التقييم</th><th>تعليق</th><th>التاريخ</th></tr></thead>
        <tbody>${rows.map((r) => `<tr>
          <td class="cell-muted">${esc(r.ref)}</td>
          <td class="cell-strong">${esc(r.customer)}</td>
          <td>${esc(r.agent_name || '—')}</td>
          <td>${chip(`${r.score} / 5`, r.score >= 4 ? 'green' : r.score === 3 ? 'amber' : 'red')}</td>
          <td class="cell-muted">${esc(r.comment)}</td>
          <td class="cell-muted">${arShortDate(r.day)}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </section>
    <aside class="card">
      <div class="card-head"><h3>توزيع التقييمات</h3></div>
      <div class="card-body">
        ${data.dist.map((d) => `<div class="stat-line"><span>${d.score} نجوم</span><b>${num(d.n)}</b></div>`).join('')}
        <div class="m-note" style="margin-top:10px">التقييم يُرسل تلقائيًا عند إغلاق التذكرة، والهدف ${pct(95)}.</div>
      </div>
    </aside>
  </div>`;
  return adminShell({ user, title: 'رضا العملاء', active: '/app/csat', content });
}

export function teamPage({ user, rows }) {
  const content = `
  <div class="kpi-grid">
    ${kpiCard('موظفو الدعم', num(rows.length), `${num(rows.filter((r) => r.status === 'متاح').length)} متاح الآن`)}
    ${kpiCard('تذاكر مفتوحة', num(rows.reduce((a, r) => a + r.open, 0)), 'موزعة على الفريق')}
    ${kpiCard('تذاكر مغلقة', num(rows.reduce((a, r) => a + r.resolved, 0)), 'إجمالي')}
    ${kpiCard('أعلى تقييم', `${Math.max(...rows.map((r) => r.csat || 0))} / 5`, 'رضا العملاء')}
  </div>
  <div class="grid-3">
    ${rows.map((a) => `<div class="person-card">
      <img src="/img/${esc(a.photo)}" alt="${esc(a.name)}" />
      <div style="flex:1">
        <h3>${esc(a.name)}</h3>
        <div style="font-size:12px;color:#5f6785">${esc(a.role)} · ${esc(a.team)}</div>
        <div class="person-stats"><span>${num(a.open)} مفتوحة</span><span>${num(a.resolved)} مغلقة</span><span>${a.csat ? a.csat + ' / 5' : '—'}</span></div>
        <div class="progress" style="margin-top:8px"><i style="width:${Math.min(100, Math.round((a.open / a.capacity) * 100))}%"></i></div>
        <div style="font-size:11.5px;color:#5f6785;margin-top:4px">حمل العمل ${num(a.open)} من ${num(a.capacity)} · ${esc(a.status)}</div>
      </div>
    </div>`).join('')}
  </div>`;
  return adminShell({ user, title: 'الفريق', active: '/app/team', content });
}

export function reportsPage({ user, data }) {
  const maxAgent = Math.max(...data.perAgent.map((a) => a.total), 1);
  const content = `
  <div class="kpi-grid">
    ${kpiCard('تذاكر هذا الشهر', num(data.monthly[0].created), 'مقارنة بالشهر السابق', 'up')}
    ${kpiCard('محلولة', num(data.monthly[0].resolved), 'داخل الشهر')}
    ${kpiCard('أول رد', `${num(data.kpis.first_response)} د`, 'متوسط')}
    ${kpiCard('رضا', pct(data.kpis.csat), 'استبيان الإغلاق')}
  </div>
  <div class="split-2-1">
    <section class="card">
      <div class="card-head"><h3>أداء الموظفين</h3><span class="muted">هذا الشهر</span></div>
      <div class="card-body agent-bars">
        ${data.perAgent.map((a, i) => `<div class="agent-bar">
          <span class="nm">${esc(a.name)}</span>
          <span class="track"><i class="fill${i % 2 ? ' alt' : ''}" style="width:${Math.round((a.total / maxAgent) * 100)}%"></i></span>
          <span class="vl">${num(a.total)} تذكرة</span>
          <span class="dl">${a.fr ? num(a.fr) + ' د' : '—'}</span>
        </div>`).join('')}
      </div>
    </section>
    <aside class="card">
      <div class="card-head"><h3>حسب القناة</h3></div>
      <div class="card-body">
        ${data.perChannel.map((c) => `<div class="stat-line"><span>${esc(c.channel)}</span><b>${num(c.n)}</b></div>`).join('')}
      </div>
    </aside>
  </div>
  <div class="grid-2">
    <section class="card"><div class="card-head"><h3>حسب الأولوية</h3></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>الأولوية</th><th>الإجمالي</th><th>مفتوح الآن</th></tr></thead>
      <tbody>${data.perPriority.map((p) => `<tr><td>${prChip(p.priority)}</td><td>${num(p.n)}</td><td>${num(p.open)}</td></tr>`).join('')}</tbody></table></div>
    </section>
    <section class="card"><div class="card-head"><h3>شهريًا</h3></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>الشهر</th><th>جديدة</th><th>محلولة</th></tr></thead>
      <tbody>${data.monthly.map((m) => `<tr><td class="cell-strong">${esc(m.m)}</td><td>${num(m.created)}</td><td>${num(m.resolved)}</td></tr>`).join('')}</tbody></table></div>
    </section>
  </div>`;
  return adminShell({ user, title: 'التقارير', active: '/app/reports', content });
}

export function adminPage({ user, settings, accounts, flash, error }) {
  const get = (k) => (settings.find((s) => s.key === k) || {}).value || '';
  const content = `
  <div class="grid-2">
    <section class="card">
      <div class="card-head"><h3>إعدادات المنصة</h3><span class="muted">تظهر في الصفحة العامة</span></div>
      <div class="card-body">
        <form class="form-grid" method="post" action="/app/admin">
          <label class="field full"><span>اسم المنصة</span><input name="brand_name" value="${esc(get('brand_name'))}" /></label>
          <label class="field"><span>هاتف الدعم</span><input name="support_phone" value="${esc(get('support_phone'))}" /></label>
          <label class="field"><span>بريد الدعم</span><input name="support_email" value="${esc(get('support_email'))}" /></label>
          <label class="field"><span>ساعات العمل</span><input name="work_hours" value="${esc(get('work_hours'))}" /></label>
          <label class="field"><span>هدف رضا العملاء ٪</span><input name="csat_target" value="${esc(get('csat_target'))}" /></label>
          <button class="btn btn-cta" type="submit">حفظ الإعدادات</button>
        </form>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h3>مستخدمو النظام</h3><span class="muted">${num(accounts.length)} حساب</span></div>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th></tr></thead>
        <tbody>${accounts.map((a) => `<tr>
          <td class="cell-strong">${esc(a.name)}</td><td class="cell-muted">${esc(a.email)}</td>
          <td>${chip(a.role === 'admin' ? 'مدير' : a.role === 'agent' ? 'موظف دعم' : 'عميل', a.role === 'admin' ? 'navy' : 'grey')}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </section>
  </div>`;
  return adminShell({ user, title: 'الإدارة', active: '/app/admin', content, flash, error });
}
