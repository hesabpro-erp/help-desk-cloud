import { doc, esc, icon, logo, langSwitch, statusChip } from './layout.js';
import { num, num1, dayMonth } from '../format.js';
import { dv } from '../i18n.js';

function mShell({ t, lang, sub, body, role, path }) {
  const home = role === 'agent' ? '/m/agent' : '/m/client';
  const account = `${home}/account`;
  const active = path === account ? 'account' : 'home';
  return doc({
    lang, t, title: `${sub} · Help Desk Cloud`, bodyClass: 'm',
    body: `<div class="m-body">
  <header class="m-head">
    ${logo({ t, href: home, size: 30, tone: 'light' })}
    <div class="m-head-actions">${langSwitch({ lang, path })}</div>
  </header>
  <div class="m-sub">${esc(sub)}</div>
  <main class="m-stack">${body}</main>
  <nav class="m-tabs">
    <a class="${active === 'home' ? 'active' : ''}" href="${home}">${icon('home', 19)}<span>${esc(t('m.home'))}</span></a>
    <a class="${active === 'account' ? 'active' : ''}" href="${account}">${icon('user', 19)}<span>${esc(t('m.account'))}</span></a>
  </nav>
</div>`,
  });
}

export function agentApp({ t, lang, mine, stats, macros, flash, path = '/m/agent' }) {
  const body = `
  <div class="m-kpi">
    <div><b>${num(lang, stats.open)}</b><span>${esc(t('m.open'))}</span></div>
    <div><b>${num(lang, stats.today)}</b><span>${esc(t('m.today'))}</span></div>
    <div><b>${num(lang, stats.csat)}%</b><span>${esc(t('m.csat'))}</span></div>
  </div>
  ${flash ? `<div class="alert alert-ok"><span>${esc(flash)}</span></div>` : ''}
  <div class="m-list-title">${esc(t('m.my_queue'))}</div>
  ${mine.length ? mine.map((x) => `<div class="m-row">
    <span class="cell-icon">${icon(x.channel === 'بريد' ? 'mail' : x.channel === 'دردشة' ? 'chat' : 'inbox', 18)}</span>
    <div class="grow"><div class="cell-strong">${esc(dv(lang, x.subject))}</div>
      <div class="muted small"><bdi>${esc(x.ref)}</bdi> · ${esc(dv(lang, x.customer))}</div></div>
    ${statusChip(t, lang, x.priority)}
  </div>`).join('') : `<div class="m-row"><div class="grow muted">${esc(t('m.no_ticket'))}</div></div>`}

  <div class="m-list-title">${esc(t('m.reply'))}</div>
  <form method="post" action="/m/agent/reply" class="m-form">
    <label class="field"><span>${esc(t('m.choose_ticket'))}</span>
      <select name="ticket_id">${mine.map((x) => `<option value="${x.id}">${esc(x.ref)} — ${esc(dv(lang, x.subject)).slice(0, 40)}</option>`).join('')}</select>
    </label>
    <label class="field"><span>${esc(t('m.reply'))}</span><textarea name="body" placeholder="${esc(t('m.reply_ph'))}" required></textarea></label>
    <button class="m-btn" type="submit">${esc(t('m.send'))}</button>
  </form>

  <div class="m-list-title">${esc(t('m.macros'))}</div>
  ${macros.map((m) => `<div class="m-row"><span class="cell-icon">${icon('chat', 18)}</span><div class="grow"><div class="cell-strong">${esc(dv(lang, m.title))}</div><div class="muted small">${esc(dv(lang, m.body)).slice(0, 70)}…</div></div></div>`).join('')}`;
  return mShell({ t, lang, sub: t('m.agent_title'), body, role: 'agent', path });
}

export function clientApp({ t, lang, mine, stats, articles, flash, path = '/m/client' }) {
  const body = `
  <div class="m-kpi">
    <div><b>${num(lang, stats.open)}</b><span>${esc(t('m.open'))}</span></div>
    <div><b>${num(lang, stats.resolved)}</b><span>${esc(t('m.resolved'))}</span></div>
    <div><b>${num(lang, stats.articles)}</b><span>${esc(t('m.articles'))}</span></div>
  </div>
  ${flash ? `<div class="alert alert-ok"><span>${esc(flash)}</span></div>` : ''}
  <div class="m-list-title">${esc(t('m.new_ticket'))}</div>
  <form method="post" action="/m/client/ticket" class="m-form">
    <label class="field"><span>${esc(t('m.subject'))}</span><input name="subject" required placeholder="${esc(t('m.subject_ph'))}" /></label>
    <label class="field"><span>${esc(t('m.details'))}</span><textarea name="body" placeholder="${esc(t('m.reply_ph'))}"></textarea></label>
    <button class="m-btn" type="submit">${esc(t('m.submit'))}</button>
  </form>

  <div class="m-list-title">${esc(t('m.my_tickets'))}</div>
  ${mine.map((x) => `<div class="m-row">
    <div class="grow"><div class="cell-strong">${esc(dv(lang, x.subject))}</div>
      <div class="muted small"><bdi>${esc(x.ref)}</bdi> · ${esc(dayMonth(lang, x.created_at))}</div></div>
    ${statusChip(t, lang, x.status)}
  </div>`).join('')}

  <div class="m-list-title">${esc(t('m.help'))}</div>
  ${articles.map((a) => `<div class="m-row"><span class="cell-icon">${icon('book', 18)}</span><div class="grow"><div class="cell-strong">${esc(dv(lang, a.title))}</div><div class="muted small">${esc(t(`enum.${a.category}`))}</div></div></div>`).join('')}`;
  return mShell({ t, lang, sub: t('m.client_title'), body, role: 'client', path });
}

export function accountPage({ t, lang, user, role, extra = {}, path }) {
  const rows = [
    [t('admin.tbl_name'), dv(lang, user.name)],
    [t('admin.tbl_email'), user.email],
    [t('admin.tbl_role'), t(`admin.role_${user.role}`)],
    [t('admin.tbl_job'), dv(lang, user.job_title)],
  ];
  if (extra.phone) rows.push([t('land.contact_phone'), extra.phone]);
  const body = `
  <div class="m-list-title">${esc(t('m.account_title'))}</div>
  ${rows.map(([k, v]) => `<div class="m-row"><div class="grow muted">${esc(k)}</div><span class="cell-strong">${esc(v)}</span></div>`).join('')}
  <form method="post" action="/logout" class="m-form"><button class="m-btn m-btn-quiet" type="submit">${esc(t('common.logout'))}</button></form>`;
  return mShell({ t, lang, sub: t('m.account_title'), body, role, path });
}
