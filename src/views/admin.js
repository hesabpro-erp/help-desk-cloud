import { adminShell, esc, icon, kpi, td, confirmForm, statusChip, pager } from './layout.js';
import { pageOf } from '../pager.js';
import { num, num1, date, dayMonth, weekday, monthLabel, pct, arCount } from '../format.js';
import { dv } from '../i18n.js';

function volumeChart(lang, t, series, height = 240) {
  const max = Math.max(...series.map((s) => Math.max(s.created, s.closed)), 1);
  // Three marks only: first, middle and last point, same helper as the tooltip.
  const marks = new Set([0, Math.floor(series.length / 2), series.length - 1]);
  return `<div class="chart months" style="height:${height}px" role="img">
    ${series.map((s) => `<div class="col">
      <div class="val">${marks.has(series.indexOf(s)) ? num(lang, s.created) : ''}</div>
      <div class="bar-pair">
        <div class="bar alt" style="height:${Math.max(6, Math.round((s.created / max) * 100))}%" title="${esc(dayMonth(lang, s.day))} · ${num(lang, s.created)} ${esc(t('reports.created'))}"></div>
        <div class="bar" style="height:${Math.max(6, Math.round((s.closed / max) * 100))}%" title="${esc(dayMonth(lang, s.day))} · ${num(lang, s.closed)} ${esc(t('reports.resolved'))}"></div>
      </div>
      <div class="col-x">${marks.has(series.indexOf(s)) ? esc(dayMonth(lang, s.day)) : ''}</div></div>`).join('')}
  </div>
  <div class="legend"><span><i class="dot rev"></i>${esc(t('reports.created'))}</span><span><i class="dot exp"></i>${esc(t('reports.resolved'))}</span></div>`;
}

function monthlyChart(lang, t, monthly, maxMonth) {
  const rows = monthly.slice().reverse();
  const marks = new Set([0, Math.floor(rows.length / 2), rows.length - 1]);
  return rows.map((m, i) => `<div class="col">
        <div class="val">${marks.has(i) ? num(lang, m.created) : ''}</div>
        <div class="bar-pair">
          <div class="bar alt" style="height:${Math.max(6, Math.round((m.created / maxMonth) * 100))}%" title="${esc(monthLabel(lang, m.m))} · ${num(lang, m.created)} ${esc(t('reports.created'))}"></div>
          <div class="bar" style="height:${Math.max(6, Math.round((m.resolved / maxMonth) * 100))}%" title="${esc(monthLabel(lang, m.m))} · ${num(lang, m.resolved)} ${esc(t('reports.resolved'))}"></div>
        </div>
        <div class="col-x">${marks.has(i) ? esc(monthLabel(lang, m.m)) : ''}</div></div>`).join('');
}

function enumSelect(t, name, values, { value = '', placeholder = '' } = {}) {
  return `<select name="${name}">
    ${placeholder ? `<option value="">${esc(placeholder)}</option>` : ''}
    ${values.map((v) => `<option value="${esc(v)}"${String(value) === v ? ' selected' : ''}>${esc(t(`enum.${v}`))}</option>`).join('')}
  </select>`;
}

export function dashboardPage({ t, lang, user, kpis, series, cats, priorities, recent, sla, flash, path }) {
  const maxCat = Math.max(...cats.map((c) => c.n), 1);
  const content = `
  <div class="kpi-grid four">
    ${kpi(t, 'dash.kpi_open', num(lang, kpis.open), 'dash.kpi_open_hint')}
    ${kpi(t, 'dash.kpi_today', num(lang, kpis.today), 'dash.kpi_today_hint')}
    ${kpi(t, 'dash.kpi_first', `${num(lang, kpis.first_response)}`, 'dash.kpi_first_hint')}
    ${kpi(t, 'dash.kpi_csat', `${num(lang, kpis.csat)}%`, 'dash.kpi_csat_hint')}
  </div>
  <div class="card">
    <div class="card-head"><h3>${esc(t('dash.volume'))}</h3><span class="muted">${esc(t('dash.volume_note'))}</span></div>
    ${volumeChart(lang, t, series)}
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>${esc(t('dash.cats'))}</h3></div>
      ${cats.map((c) => `<div class="stat-line"><span>${esc(dv(lang, c.category))}</span><span class="muted">${num(lang, c.open)} ${esc(t('reports.open'))}</span><b>${num(lang, c.n)}</b></div>
        <div class="progress"><i style="width:${Math.round((c.n / maxCat) * 100)}%"></i></div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><h3>${esc(t('dash.sla'))}</h3><span class="muted">${esc(t('dash.sla_note'))}</span></div>
      ${sla.map((s) => `<div class="stat-line"><span>${esc(dv(lang, s.priority))}</span><span class="muted">${num(lang, s.first_response_min)} ${esc(t('ticket.minutes'))} / ${num(lang, s.resolution_hours)} ${esc(t('ticket.hours'))}</span><b>${num1(lang, s.compliance)}%</b></div>
        <div class="progress"><i style="width:${Math.min(100, Number(s.compliance) || 0)}%"></i></div>`).join('')}
    </div>
  </div>
  <div class="card">
    <div class="card-head"><h3>${esc(t('dash.recent'))}</h3><a class="link" href="/app/inbox">${esc(t('dash.all_tickets'))}</a></div>
    <div class="table-wrap"><table class="data inbox-table">
      <thead><tr>
        <th>${esc(t('inbox.subject'))}</th><th>${esc(t('inbox.customer'))}</th><th>${esc(t('inbox.priority'))}</th>
        <th>${esc(t('inbox.status'))}</th><th>${esc(t('inbox.created'))}</th><th class="ta-end">${esc(t('common.actions'))}</th>
      </tr></thead>
      <tbody>${recent.map((x) => `<tr>
        ${td(t('inbox.subject'), `<span class="cell-strong">${esc(dv(lang, x.subject))}</span><div class="muted small"><bdi>${esc(x.ref)}</bdi></div>`)}
        ${td(t('inbox.customer'), esc(dv(lang, x.customer)))}
        ${td(t('inbox.priority'), statusChip(t, lang, x.priority))}
        ${td(t('inbox.status'), statusChip(t, lang, x.status))}
        ${td(t('inbox.created'), esc(dayMonth(lang, x.created_at)), 'muted')}
        ${td(t('common.actions'), `<a class="btn btn-sm btn-quiet" href="/app/ticket?id=${x.id}">${esc(t('common.open'))}</a>`, 'ta-end')}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('dash.title'), active: '/app', content, flash, path });
}

export function inboxPage({ t, lang, user, rows, total = rows.length, opts, filters, customers, agents, flash, error, path }) {
  const paged = pageOf(rows, filters.page, 60);
  const content = `
  <details class="form-card"${error ? ' open' : ''}>
    <summary>${icon('plus', 16)}<span>${esc(t('inbox.new'))}</span></summary>
    <form class="form-grid" method="post" action="/app/tickets">
      <label class="field wide"><span>${esc(t('inbox.subject'))}</span><input name="subject" required /></label>
      <label class="field"><span>${esc(t('inbox.customer'))}</span>
        <select name="customer_id" required>${customers.map((c) => `<option value="${c.id}">${esc(dv(lang, c.name))} — ${esc(dv(lang, c.company))}</option>`).join('')}</select>
      </label>
      <label class="field"><span>${esc(t('inbox.agent'))}</span>
        <select name="agent_id"><option value="">${esc(t('inbox.unassigned'))}</option>${agents.map((a) => `<option value="${a.id}">${esc(dv(lang, a.name))}</option>`).join('')}</select>
      </label>
      <label class="field"><span>${esc(t('inbox.channel'))}</span>${enumSelect(t, 'channel', ['بريد', 'دردشة', 'واتساب', 'الموقع'], { value: 'بريد' })}</label>
      <label class="field"><span>${esc(t('inbox.priority'))}</span>${enumSelect(t, 'priority', ['عاجل', 'مرتفع', 'عادي', 'منخفض'], { value: 'عادي' })}</label>
      <label class="field"><span>${esc(t('inbox.category'))}</span>${enumSelect(t, 'category', ['مشكلة دخول', 'استفسار دفع', 'خطأ بالتطبيق', 'طلب ميزة', 'أخرى'], { value: 'أخرى' })}</label>
      <label class="field wide"><span>${esc(t('inbox.first_msg'))}</span><input name="body" placeholder="${esc(t('inbox.first_msg_ph'))}" /></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('plus', 15)}<span>${esc(t('inbox.new'))}</span></button></div>
    </form>
  </details>

  <div class="card">
    <div class="card-head"><h3>${esc(t('inbox.filter'))}</h3><span class="muted">${num(lang, paged.rows.length)}${paged.rows.length < total ? ` ${esc(t('common.of'))} ${num(lang, total)}` : ''}</span></div>
    <form class="filter-bar" method="get" action="/app/inbox">
      <input name="q" value="${esc(filters.q)}" placeholder="${esc(t('inbox.search_ph'))}" />
      <select name="status"><option value="">${esc(t('inbox.all_status'))}</option>${opts.statuses.map((s) => `<option value="${esc(s)}"${filters.status === s ? ' selected' : ''}>${esc(t(`enum.${s}`))}</option>`).join('')}</select>
      <select name="category"><option value="">${esc(t('inbox.all_cats'))}</option>${opts.categories.map((s) => `<option value="${esc(s)}"${filters.category === s ? ' selected' : ''}>${esc(t(`enum.${s}`))}</option>`).join('')}</select>
      <select name="priority"><option value="">${esc(t('inbox.all_prio'))}</option>${opts.priorities.map((s) => `<option value="${esc(s)}"${filters.priority === s ? ' selected' : ''}>${esc(t(`enum.${s}`))}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">${esc(t('common.apply'))}</button>
      <a class="btn btn-sm btn-quiet" href="/app/inbox">${esc(t('common.reset'))}</a>
    </form>
    ${paged.rows.length ? `<div class="table-wrap"><table class="data inbox-table">
      <thead><tr>
        <th>${esc(t('inbox.subject'))}</th><th>${esc(t('inbox.customer'))}</th><th>${esc(t('inbox.agent'))}</th>
        <th>${esc(t('inbox.priority'))}</th><th>${esc(t('inbox.status'))}</th><th class="ta-end">${esc(t('common.actions'))}</th>
      </tr></thead>
      <tbody>${paged.rows.map((x) => `<tr>
        ${td(t('inbox.subject'), `<a class="cell-strong" href="/app/ticket?id=${x.id}">${esc(dv(lang, x.subject))}</a><div class="muted small"><bdi>${esc(x.ref)}</bdi> · ${esc(t(`enum.${x.channel}`))} · ${esc(dayMonth(lang, x.created_at))}</div>`)}
        ${td(t('inbox.customer'), esc(dv(lang, x.customer)))}
        ${td(t('inbox.agent'), esc(dv(lang, x.agent_name) || t('inbox.unassigned')))}
        ${td(t('inbox.priority'), statusChip(t, lang, x.priority))}
        ${td(t('inbox.status'), statusChip(t, lang, x.status))}
        ${td(t('common.actions'), `<div class="row-actions"><a class="btn btn-sm btn-quiet" href="/app/ticket?id=${x.id}">${esc(t('common.open'))}</a><a class="btn btn-sm btn-quiet" href="/app/tickets/${x.id}/delete">${esc(t('common.delete'))}</a></div>`, 'ta-end')}
      </tr>`).join('')}</tbody>
    </table></div>${pager({ t, lang, path: '/app/inbox', filters, page: paged.page, pages: paged.pages })}` : `<div class="empty-state">${icon('inbox', 26)}<p>${esc(filters.q ? t('common.no_match').replace('{q}', filters.q) : t('inbox.empty'))}</p></div>`}
  </div>`;
  return adminShell({ t, lang, user, title: t('inbox.title'), active: '/app/inbox', content, flash, error, path });
}

export function ticketPage({ t, lang, user, ticket, flash, error, path }) {
  const content = `
  <div class="card">
    <div class="ticket-head">
      <div>
        <h2>${esc(dv(lang, ticket.subject))}</h2>
        <div class="ticket-meta">
          <span><bdi>${esc(ticket.ref)}</bdi></span>
          <span>${esc(t('inbox.customer'))}: <b>${esc(dv(lang, ticket.customer))}</b></span>
          <span>${esc(t('inbox.agent'))}: <b>${esc(dv(lang, ticket.agent_name) || t('inbox.unassigned'))}</b></span>
          <span>${esc(t('inbox.channel'))}: <b>${esc(t(`enum.${ticket.channel}`))}</b></span>
          <span>${esc(t('inbox.category'))}: <b>${esc(t(`enum.${ticket.category}`))}</b></span>
          <span>${esc(t('inbox.created'))}: <b>${esc(date(lang, ticket.created_at))}</b></span>
        </div>
      </div>
      <div class="row-actions">
        ${statusChip(t, lang, ticket.priority)}${statusChip(t, lang, ticket.status)}
        <a class="btn btn-sm btn-quiet" href="/app/tickets/${ticket.id}/delete">${esc(t('common.delete'))}</a>
      </div>
    </div>
    <div class="thread">
      ${ticket.messages.length ? ticket.messages.map((m) => `<div class="msg ${m.side === 'فريق' ? 'me' : 'them'}">
        <div class="msg-head"><b>${esc(dv(lang, m.author))}</b><span>${esc(date(lang, m.created_at))}</span></div>
        <p>${esc(dv(lang, m.body))}</p>
      </div>`).join('') : `<div class="muted">${esc(t('common.empty'))}</div>`}
    </div>
    <form class="reply-form" method="post" action="/app/tickets/${ticket.id}/reply">
      <label class="field"><span>${esc(t('ticket.reply'))}</span><textarea name="body" placeholder="${esc(t('ticket.reply_ph'))}" required></textarea></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('send', 15)}<span>${esc(t('ticket.send'))}</span></button>
        <a class="btn btn-quiet" href="/app/inbox">${esc(t('ticket.back'))}</a></div>
    </form>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>${esc(t('ticket.details'))}</h3></div>
      <div class="stat-line"><span>${esc(t('ticket.first_resp'))}</span><b>${ticket.first_response_min == null ? esc(t('ticket.not_yet')) : `${num(lang, ticket.first_response_min)} ${esc(t('ticket.minutes'))}`}</b></div>
      <div class="stat-line"><span>${esc(t('ticket.resolved'))}</span><b>${ticket.resolved_at ? esc(date(lang, ticket.resolved_at)) : esc(t('ticket.not_yet'))}</b></div>
      <div class="stat-line"><span>${esc(t('csat.score'))}</span><b>${ticket.satisfaction ? `${num(lang, ticket.satisfaction)} / 5` : esc(t('common.none'))}</b></div>
    </div>
    <div class="card">
      <div class="card-head"><h3>${esc(t('ticket.customer_file'))}</h3></div>
      <div class="stat-line"><span>${esc(t('inbox.customer'))}</span><b>${esc(dv(lang, ticket.customer))}</b></div>
      <div class="stat-line"><span>${esc(t('customers.company'))}</span><b>${esc(dv(lang, ticket.company))}</b></div>
      <div class="stat-line"><span>${esc(t('customers.city'))}</span><b>${esc(dv(lang, ticket.city))}</b></div>
      <div class="stat-line"><span>${esc(t('customers.tier'))}</span><b>${esc(t(`enum.${ticket.tier}`))}</b></div>
    </div>
  </div>`;
  return adminShell({ t, lang, user, title: t('ticket.title'), active: '/app/inbox', content, flash, error, path });
}

export function customersPage({ t, lang, user, rows, path }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>${esc(t('customers.title'))}</h3><span class="muted">${num(lang, rows.length)} ${esc(t('customers.count'))}</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('inbox.customer'))}</th><th>${esc(t('customers.company'))}</th><th>${esc(t('customers.city'))}</th>
        <th>${esc(t('customers.tier'))}</th><th>${esc(t('customers.tickets'))}</th><th>${esc(t('customers.since'))}</th>
        <th class="ta-end">${esc(t('common.actions'))}</th>
      </tr></thead>
      <tbody>${rows.map((c) => `<tr>
        ${td(t('inbox.customer'), `<img class="thumb-av" src="/img/${esc(c.photo)}" alt="" loading="lazy" /><span class="cell-strong">${esc(dv(lang, c.name))}</span><div class="muted small">${esc(c.email)}</div>`)}
        ${td(t('customers.company'), esc(dv(lang, c.company)))}
        ${td(t('customers.city'), esc(dv(lang, c.city)), 'muted')}
        ${td(t('customers.tier'), `<span class="chip chip-neutral">${esc(t(`enum.${c.tier}`))}</span>`)}
        ${td(t('customers.tickets'), lang === 'ar' ? `${num(lang, c.open)} ${esc(t('reports.open'))} · ${num(lang, c.total)}` : `${num(lang, c.open)} open of ${num(lang, c.total)}`)}
        ${td(t('customers.since'), esc(date(lang, c.since)), 'muted')}
        ${td(t('common.actions'), `<a class="btn btn-sm btn-quiet" href="/app/customers/${c.id}/delete">${esc(t('common.delete'))}</a>`, 'ta-end')}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('customers.title'), active: '/app/customers', content, path });
}

export function teamPage({ t, lang, user, rows, path }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi(t, 'team.count', num(lang, rows.length), '')}
    ${kpi(t, 'team.open', num(lang, rows.reduce((a, r) => a + r.open, 0)), '')}
    ${kpi(t, 'team.resolved', num(lang, rows.reduce((a, r) => a + r.resolved, 0)), '')}
    ${kpi(t, 'team.csat', `${num(lang, Math.round(rows.reduce((a, r) => a + (r.csat || 0), 0) / Math.max(rows.length, 1)))}%`, '')}
  </div>
  <div class="card">
    <div class="card-head"><h3>${esc(t('team.title'))}</h3><span class="muted">${esc(t('team.status'))}</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('admin.tbl_name'))}</th><th>${esc(t('team.role'))}</th><th>${esc(t('team.team'))}</th>
        <th>${esc(t('team.open'))}</th><th>${esc(t('team.resolved'))}</th><th>${esc(t('team.csat'))}</th>
        <th>${esc(t('team.capacity'))}</th><th>${esc(t('team.status'))}</th>
      </tr></thead>
      <tbody>${rows.map((a) => `<tr>
        ${td(t('admin.tbl_name'), `<img class="thumb-av" src="/img/${esc(a.photo)}" alt="" loading="lazy" /><span class="cell-strong">${esc(dv(lang, a.name))}</span>`)}
        ${td(t('team.role'), esc(dv(lang, a.role)))}
        ${td(t('team.team'), esc(dv(lang, a.team)), 'muted')}
        ${td(t('team.open'), num(lang, a.open))}
        ${td(t('team.resolved'), num(lang, a.resolved))}
        ${td(t('team.csat'), a.csat ? `${num1(lang, a.csat)} / 5` : '—')}
        ${td(t('team.capacity'), num(lang, a.capacity), 'muted')}
        ${td(t('team.status'), statusChip(t, lang, a.status))}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('team.title'), active: '/app/team', content, path });
}

export function slaPage({ t, lang, user, rows, path }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>${esc(t('sla.title'))}</h3><span class="muted">${esc(t('sla.note'))}</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('sla.priority'))}</th><th>${esc(t('sla.first'))}</th><th>${esc(t('sla.resolution'))}</th>
        <th>${esc(t('sla.breaches'))}</th><th>${esc(t('sla.compliance'))}</th>
      </tr></thead>
      <tbody>${rows.map((s) => `<tr>
        ${td(t('sla.priority'), statusChip(t, lang, s.priority))}
        ${td(t('sla.first'), num(lang, s.first_response_min))}
        ${td(t('sla.resolution'), num(lang, s.resolution_hours))}
        ${td(t('sla.breaches'), num(lang, s.breaches), 'muted')}
        ${td(t('sla.compliance'), `${num1(lang, s.compliance)}%`)}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('sla.title'), active: '/app/sla', content, path });
}

export function knowledgePage({ t, lang, user, rows, total = rows.length, stats, opts, filters, path }) {
  const paged = pageOf(rows, filters.page, 40);
  const content = `
  <div class="kpi-grid four">
    ${kpi(t, 'kb.count', num(lang, stats.total), '')}
    ${kpi(t, 'kb.status', num(lang, stats.published), '')}
    ${kpi(t, 'kb.views', num(lang, stats.views), '')}
    ${kpi(t, 'kb.helpful', num(lang, stats.helpful), '')}
  </div>
  <div class="card">
    <div class="card-head"><h3>${esc(t('kb.filter'))}</h3><span class="muted">${num(lang, paged.rows.length)}${paged.rows.length < total ? ` ${esc(t('common.of'))} ${num(lang, total)}` : ''}</span></div>
    <form class="filter-bar" method="get" action="/app/knowledge">
      <input name="q" value="${esc(filters.q)}" placeholder="${esc(t('kb.search_ph'))}" />
      <select name="category"><option value="">${esc(t('kb.all_cats'))}</option>${opts.categories.map((c) => `<option value="${esc(c)}"${filters.category === c ? ' selected' : ''}>${esc(t(`enum.${c}`))}</option>`).join('')}</select>
      <select name="status"><option value="">${esc(t('kb.all_status'))}</option>${['منشور', 'مسودة'].map((c) => `<option value="${esc(c)}"${filters.status === c ? ' selected' : ''}>${esc(t(`enum.${c}`))}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">${esc(t('common.apply'))}</button>
      <a class="btn btn-sm btn-quiet" href="/app/knowledge">${esc(t('common.reset'))}</a>
    </form>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('kb.title'))}</th><th>${esc(t('macros.category'))}</th><th>${esc(t('kb.views'))}</th>
        <th>${esc(t('kb.helpful'))}</th><th>${esc(t('kb.updated'))}</th><th>${esc(t('kb.status'))}</th>
        <th class="ta-end">${esc(t('common.actions'))}</th>
      </tr></thead>
      <tbody>${paged.rows.length ? paged.rows.map((a) => `<tr>
        ${td(t('kb.title'), `<span class="cell-strong">${esc(dv(lang, a.title))}</span><div class="muted small"><bdi>${esc(a.ref)}</bdi></div>`)}
        ${td(t('macros.category'), esc(t(`enum.${a.category}`)))}
        ${td(t('kb.views'), num(lang, a.views))}
        ${td(t('kb.helpful'), num(lang, a.helpful), 'muted')}
        ${td(t('kb.updated'), esc(dayMonth(lang, a.updated_at)), 'muted')}
        ${td(t('kb.status'), statusChip(t, lang, a.status))}
        ${td(t('common.actions'), `<a class="btn btn-sm btn-quiet" href="/app/knowledge/${a.id}/delete">${esc(t('common.delete'))}</a>`, 'ta-end')}
      </tr>`).join('') : `<tr><td colspan="7"><div class="empty-state">${icon('book', 26)}<p>${esc(filters.q ? t('common.no_match').replace('{q}', filters.q) : t('kb.empty'))}</p></div></td></tr>`}</tbody>
    </table></div>
    ${pager({ t, lang, path: '/app/knowledge', filters, page: paged.page, pages: paged.pages })}
  </div>`;
  return adminShell({ t, lang, user, title: t('kb.title'), active: '/app/knowledge', content, path });
}

export function macrosPage({ t, lang, user, rows, path }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>${esc(t('macros.title'))}</h3><span class="muted">${num(lang, rows.length)} ${esc(t('macros.count'))}</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('macros.title'))}</th><th>${esc(t('macros.category'))}</th><th>${esc(t('macros.uses'))}</th><th>${esc(t('macros.owner'))}</th>
        <th class="ta-end">${esc(t('common.actions'))}</th>
      </tr></thead>
      <tbody>${rows.map((m) => `<tr>
        ${td(t('macros.title'), `<span class="cell-strong">${esc(dv(lang, m.title))}</span><div class="muted small">${esc(dv(lang, m.body))}</div>`)}
        ${td(t('macros.category'), esc(t(`enum.${m.category}`)))}
        ${td(t('macros.uses'), num(lang, m.uses))}
        ${td(t('macros.owner'), esc(dv(lang, m.owner)), 'muted')}
        ${td(t('common.actions'), `<a class="btn btn-sm btn-quiet" href="/app/macros/${m.id}/delete">${esc(t('common.delete'))}</a>`, 'ta-end')}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('macros.title'), active: '/app/macros', content, path });
}

export function automationPage({ t, lang, user, rows, path }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>${esc(t('auto.title'))}</h3><span class="muted">${num(lang, rows.length)} ${esc(t('auto.count'))}</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('auto.title'))}</th><th>${esc(t('auto.trigger'))}</th><th>${esc(t('auto.action'))}</th>
        <th>${esc(t('auto.runs'))}</th><th>${esc(t('auto.status'))}</th><th>${esc(t('auto.last'))}</th>
      </tr></thead>
      <tbody>${rows.map((a) => `<tr>
        ${td(t('auto.title'), `<span class="cell-strong">${esc(dv(lang, a.name))}</span>`)}
        ${td(t('auto.trigger'), esc(dv(lang, a.trigger_text)), 'muted')}
        ${td(t('auto.action'), esc(dv(lang, a.action_text)), 'muted')}
        ${td(t('auto.runs'), num(lang, a.runs))}
        ${td(t('auto.status'), statusChip(t, lang, a.status))}
        ${td(t('auto.last'), esc(dayMonth(lang, a.last_run)), 'muted')}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('auto.title'), active: '/app/automation', content, path });
}

export function csatPage({ t, lang, user, data, rows, path }) {
  const max = Math.max(...data.dist.map((d) => d.n), 1);
  const content = `
  <div class="kpi-grid four">
    ${kpi(t, 'csat.avg', `${num1(lang, data.avg)} / 5`, '')}
    ${kpi(t, 'csat.pct', `${num(lang, data.pct)}%`, '')}
    ${kpi(t, 'csat.total', num(lang, data.total), '')}
    ${kpi(t, 'dash.kpi_csat', `${num(lang, data.pct)}%`, 'dash.kpi_csat_hint')}
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>${esc(t('csat.dist'))}</h3></div>
      ${data.dist.map((d) => `<div class="stat-line"><span>${num(lang, d.score)} / 5</span><b>${num(lang, d.n)}</b></div>
        <div class="progress"><i style="width:${Math.round((d.n / max) * 100)}%"></i></div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><h3>${esc(t('csat.recent'))}</h3></div>
      <div class="table-wrap"><table class="data compact">
        <thead><tr><th>${esc(t('csat.ticket'))}</th><th>${esc(t('csat.score'))}</th><th>${esc(t('inbox.customer'))}</th></tr></thead>
        <tbody>${rows.map((r) => `<tr>
          ${td(t('csat.ticket'), `<span class="cell-strong"><bdi>${esc(r.ref)}</bdi></span><div class="muted small">${esc(dv(lang, r.subject))}</div>`)}
          ${td(t('csat.score'), `${num(lang, r.score)} / 5`)}
          ${td(t('inbox.customer'), esc(dv(lang, r.customer)), 'muted')}
        </tr>`).join('')}</tbody>
      </table></div>
    </div>
  </div>`;
  return adminShell({ t, lang, user, title: t('csat.title'), active: '/app/csat', content, path });
}

export function reportsPage({ t, lang, user, data, path }) {
  const maxMonth = Math.max(...data.monthly.map((m) => m.created), 1);
  const maxChan = Math.max(...data.perChannel.map((c) => c.n), 1);
  const content = `
  <div class="card">
    <div class="card-head"><h3>${esc(t('reports.monthly'))}</h3></div>
    <div class="chart months" style="height:230px" role="img">
      ${monthlyChart(lang, t, data.monthly, maxMonth)}
    </div>
    <div class="legend"><span><i class="dot rev"></i>${esc(t('reports.created'))}</span><span><i class="dot exp"></i>${esc(t('reports.resolved'))}</span></div>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>${esc(t('reports.channels'))}</h3></div>
      ${data.perChannel.map((c) => `<div class="stat-line"><span>${esc(t(`enum.${c.channel}`))}</span><b>${num(lang, c.n)}</b></div>
        <div class="progress"><i style="width:${Math.round((c.n / maxChan) * 100)}%"></i></div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><h3>${esc(t('reports.priority'))}</h3></div>
      ${data.perPriority.map((p) => `<div class="stat-line"><span>${esc(dv(lang, p.priority))}</span><span class="muted">${num(lang, p.open)} ${esc(t('reports.open'))}</span><b>${num(lang, p.n)}</b></div>`).join('')}
    </div>
  </div>
  <div class="card">
    <div class="card-head"><h3>${esc(t('reports.agents'))}</h3></div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>${esc(t('admin.tbl_name'))}</th><th>${esc(t('reports.total'))}</th><th>${esc(t('reports.resolved'))}</th><th>${esc(t('reports.first'))}</th></tr></thead>
      <tbody>${data.perAgent.map((a) => `<tr>
        ${td(t('admin.tbl_name'), `<img class="thumb-av" src="/img/${esc(a.photo)}" alt="" loading="lazy" /><span class="cell-strong">${esc(dv(lang, a.name))}</span>`)}
        ${td(t('reports.total'), num(lang, a.total))}
        ${td(t('reports.resolved'), num(lang, a.resolved))}
        ${td(t('reports.first'), a.fr ? `${num(lang, Math.round(a.fr))} ${esc(t('ticket.minutes'))}` : '—', 'muted')}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('reports.title'), active: '/app/reports', content, path });
}

export function adminPage({ t, lang, user, accounts, settings, flash, error, path }) {
  const content = `
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>${esc(t('admin.settings'))}</h3></div>
      <form class="form-stack" method="post" action="/app/admin">
        <label class="field"><span>${esc(t('admin.brand'))}</span><input name="brand_name" value="${esc(dv(lang, settings.brand_name || ''))}" /></label>
        <label class="field"><span>${esc(t('admin.support_email'))}</span><input name="support_email" value="${esc(settings.support_email || '')}" /></label>
        <label class="field"><span>${esc(t('admin.support_phone'))}</span><input name="support_phone" value="${esc(settings.support_phone || '')}" /></label>
        <button class="btn btn-primary" type="submit">${esc(t('common.save'))}</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>${esc(t('admin.accounts'))}</h3><span class="muted">${lang === 'en' ? `${num(lang, accounts.length)} ${esc(t('admin.accounts_hint'))}` : esc(arCount(accounts.length, 'حساب', 'حسابان', 'حسابات', 'حساب'))}</span></div>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>${esc(t('admin.tbl_name'))}</th><th>${esc(t('admin.tbl_email'))}</th><th>${esc(t('admin.tbl_role'))}</th></tr></thead>
        <tbody>${accounts.map((a) => `<tr>
          ${td(t('admin.tbl_name'), `<span class="cell-strong">${esc(dv(lang, a.name))}</span>${a.id === user.id ? `<span class="chip chip-neutral">${esc(t('common.you'))}</span>` : ''}`)}
          ${td(t('admin.tbl_email'), esc(a.email), 'muted')}
          ${td(t('admin.tbl_role'), `<span class="chip chip-neutral">${esc(t(`admin.role_${a.role}`))}</span>`)}
        </tr>`).join('')}</tbody>
      </table></div>
    </div>
  </div>

  <details class="form-card"${error ? ' open' : ''}>
    <summary>${icon('plus', 16)}<span>${esc(t('admin.add'))}</span></summary>
    <form class="form-grid" method="post" action="/app/admin/users">
      <label class="field"><span>${esc(t('admin.name'))}</span><input name="name" required /></label>
      <label class="field"><span>${esc(t('admin.email'))}</span><input name="email" type="email" required placeholder="name@daamcloud.app" /></label>
      <label class="field"><span>${esc(t('admin.password'))}</span><input name="password" type="password" required minlength="8" placeholder="${esc(t('admin.password_hint'))}" /></label>
      <label class="field"><span>${esc(t('admin.role'))}</span>
        <select name="role">
          <option value="admin">${esc(t('admin.role_admin'))}</option>
          <option value="agent">${esc(t('admin.role_agent'))}</option>
          <option value="client">${esc(t('admin.role_client'))}</option>
        </select>
      </label>
      <label class="field"><span>${esc(t('admin.job'))}</span><input name="job_title" /></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('plus', 15)}<span>${esc(t('admin.add'))}</span></button></div>
    </form>
  </details>

  <div class="card">
    <div class="card-head"><h3>${esc(t('admin.accounts'))}</h3><span class="muted">${esc(t('admin.tbl_actions'))}</span></div>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th>${esc(t('admin.tbl_name'))}</th><th>${esc(t('admin.tbl_email'))}</th><th>${esc(t('admin.tbl_role'))}</th>
        <th>${esc(t('admin.tbl_job'))}</th><th class="ta-end">${esc(t('admin.tbl_actions'))}</th>
      </tr></thead>
      <tbody>${accounts.map((a) => `<tr>
        ${td(t('admin.tbl_name'), `<span class="cell-strong">${esc(dv(lang, a.name))}</span>`)}
        ${td(t('admin.tbl_email'), esc(a.email), 'muted')}
        ${td(t('admin.tbl_role'), `<span class="chip chip-neutral">${esc(t(`admin.role_${a.role}`))}</span>`)}
        ${td(t('admin.tbl_job'), esc(dv(lang, a.job_title)), 'muted')}
        ${td(t('common.actions'), a.id === user.id ? '<span class="muted small">—</span>' : `<a class="btn btn-sm btn-quiet" href="/app/admin/users/${a.id}/delete">${esc(t('common.delete'))}</a>`, 'ta-end')}
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ t, lang, user, title: t('admin.title'), active: '/app/admin', content, flash, error, path });
}
