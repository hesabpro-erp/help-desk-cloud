import { getSetting } from '../db.js';
import { dirOf, otherLang, dv } from '../i18n.js';
import { num } from '../format.js';
import { pagerHref } from '../pager.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const ICONS = {
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
  inbox: '<path d="M3 12l3-7h12l3 7v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 12h5l1 2h6l1-2h5"/>',
  ticket: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z"/><path d="M12 9v6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h6v18H6a2 2 0 0 1-2-2z"/><path d="M20 5a2 2 0 0 0-2-2h-6v18h6a2 2 0 0 0 2-2z"/>',
  chat: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  zap: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  star: '<path d="M12 4l2.4 5 5.6.8-4 4 .9 5.6L12 16.8 7.1 19.4 8 13.8l-4-4 5.6-.8z"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3.4 3.4 0 0 1 0 6.6"/><path d="M18 20a5.6 5.6 0 0 0-2-4.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  logout: '<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4"/><path d="M9 12h10"/>',
  phone: '<path d="M7 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 5 5.2A2 2 0 0 1 7 3z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  send: '<path d="M4 12l16-8-6 16-2-6z"/>',
  filter: '<path d="M4 6h16l-6 7v6l-4-2v-4z"/>',
};

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// The mark: rounded navy tile with a chat bubble and a check.
export function logoMark(size = 32, id = 'lm') {
  return `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#2b3a96"/><stop offset="1" stop-color="#6d28d9"/>
  </linearGradient></defs>
  <rect width="40" height="40" rx="11" fill="url(#${id})"/>
  <path d="M9 12h22v13H17l-6 5v-5H9z" fill="#eef0ff" opacity=".96"/>
  <path d="M15 18.5l3.2 3.2 6.8-6.4" stroke="#4c1d95" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

export function logo({ t, href = '/', size = 34, tone = 'dark', tagline = false }) {
  return `<a class="lockup lockup-${tone}" href="${href}" aria-label="${esc(t('brand.name'))}">
  ${logoMark(size, `lg-${size}-${tone}`)}
  <span class="lockup-text">
    <span class="lockup-name">Help Desk Cloud</span>
    ${tagline ? `<span class="lockup-tag">${esc(t('brand.tagline'))}</span>` : ''}
  </span>
</a>`;
}

export function langSwitch({ t, lang, path = '/' }) {
  const target = otherLang(lang);
  const label = target === 'en' ? 'English' : 'عربي';
  return `<a class="lang-switch" href="/lang/${target}?next=${encodeURIComponent(path)}" aria-label="${esc(t('common.lang_switch_aria'))}">
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>
  <span>${esc(label)}</span>
</a>`;
}

export function doc({ lang, t, title, description = '', body, bodyClass = '' }) {
  return `<!doctype html>
<html lang="${lang}" dir="${dirOf(lang)}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="preload" href="/fonts/Tajawal-700.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/styles.css" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
</head>
<body class="${esc(bodyClass)}">
${body}
</body>
</html>`;
}

export function publicNav({ t, lang, path = '/' }) {
  const links = [['/', 'nav.home'], ['/#features', 'nav.features'], ['/#channels', 'nav.channels'], ['/#kb', 'nav.kb'], ['/#contact', 'nav.contact']];
  return `<header class="site-head">
  <div class="site-head-inner">
    ${logo({ t, href: '/', size: 34 })}
    <nav class="site-links">${links.map(([href, key]) => `<a href="${href}">${esc(t(key))}</a>`).join('')}</nav>
    <div class="site-actions">
      ${langSwitch({ t, lang, path })}
      <a class="btn btn-primary btn-sm" href="/login">${esc(t('land.cta_login'))}</a>
    </div>
  </div>
</header>`;
}

export function publicFooter({ t, lang }) {
  const brand = dv(lang, getSetting('brand_name', 'Help Desk Cloud'));
  return `<footer class="site-foot" id="contact">
  <div class="site-foot-inner">
    <div class="foot-brand">
      ${logo({ t, href: '/', size: 36, tone: 'light', tagline: true })}
      <p>${esc(t('land.lead'))}</p>
    </div>
    <div><h4>${esc(t('footer.platform'))}</h4><ul>
      <li><a href="/#features">${esc(t('nav.features'))}</a></li>
      <li><a href="/#channels">${esc(t('nav.channels'))}</a></li>
      <li><a href="/#kb">${esc(t('nav.kb'))}</a></li>
      <li><a href="/login">${esc(t('footer.login'))}</a></li>
    </ul></div>
    <div><h4>${esc(t('footer.company'))}</h4><ul>
      <li>${esc(brand)}</li>
      <li>${esc(dv(lang, getSetting('address', '')))}</li>
      <li>${esc(getSetting('support_phone', ''))}</li>
      <li>${esc(getSetting('support_email', ''))}</li>
    </ul></div>
    <div><h4>${esc(t('footer.support'))}</h4><ul>
      <li>${esc(t('footer.help'))}</li>
      <li>${esc(t('footer.faq'))}</li>
      <li><a href="/login">${esc(t('footer.login'))}</a></li>
    </ul></div>
  </div>
  <div class="foot-note">© 2026 ${esc(brand)} — ${esc(t('footer.rights'))}</div>
</footer>`;
}

export const NAV_ITEMS = [
  ['/app', 'dash.title', 'home'],
  ['/app/inbox', 'inbox.title', 'inbox'],
  ['/app/customers', 'customers.title', 'users'],
  ['/app/team', 'team.title', 'user'],
  ['/app/sla', 'sla.title', 'clock'],
  ['/app/knowledge', 'kb.title', 'book'],
  ['/app/macros', 'macros.title', 'chat'],
  ['/app/automation', 'auto.title', 'zap'],
  ['/app/csat', 'csat.title', 'star'],
  ['/app/reports', 'reports.title', 'chart'],
  ['/app/admin', 'admin.title', 'shield'],
];

function confirmDialog(t) {
  return `<dialog class="confirm-dialog" id="confirmDialog">
  <form method="dialog" class="dialog-card">
    <h3>${esc(t('common.confirm_title'))}</h3>
    <p id="confirmText">${esc(t('common.confirm_body'))}</p>
    <div class="dialog-actions">
      <button class="btn btn-quiet" value="cancel">${esc(t('common.cancel'))}</button>
      <button class="btn btn-danger-solid" value="confirm">${esc(t('common.yes_delete'))}</button>
    </div>
  </form>
</dialog>`;
}

const DRAWER_JS = `<script>
(function(){
  var body=document.body, open=document.querySelector('[data-drawer-open]'), close=document.querySelector('[data-drawer-close]'), scrim=document.querySelector('.drawer-scrim');
  function set(v){ body.classList.toggle('drawer-open', v); }
  if(open) open.addEventListener('click', function(){ set(true); });
  if(close) close.addEventListener('click', function(){ set(false); });
  if(scrim) scrim.addEventListener('click', function(){ set(false); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') set(false); });
  var dlg = document.getElementById('confirmDialog');
  var pending = null;
  document.querySelectorAll('form.delete-form').forEach(function(f){
    f.addEventListener('submit', function(e){
      if (f.dataset.ok === '1') return;
      e.preventDefault();
      pending = f;
      document.getElementById('confirmText').textContent = f.dataset.confirm || '';
      dlg.showModal();
    });
  });
  if (dlg) dlg.addEventListener('close', function(){
    if (dlg.returnValue === 'confirm' && pending) { pending.dataset.ok = '1'; pending.submit(); }
    pending = null;
  });
  if (location.hash === '#drawer') set(true);
  if (location.hash === '#new') { var d = document.querySelector('details.form-card'); if (d) d.open = true; }
  if (location.hash === '#confirm') { var b = document.querySelector('form.delete-form button'); if (b) b.click(); }
})();
</script>`;

export function adminShell({ t, lang, user, title, active, content, flash = '', error = '', path = '' }) {
  const shell = `<div class="shell">
  <aside class="sidebar" id="sidebar">
    <div class="side-top">
      ${logo({ t, href: '/app', size: 34, tone: 'light' })}
      <button class="icon-btn side-close" type="button" data-drawer-close aria-label="${esc(t('common.close'))}">${icon('close', 18)}</button>
    </div>
    <nav class="side-nav">
      ${NAV_ITEMS.map(([href, key, ico]) => `<a href="${href}"${href === active ? ' class="active"' : ''}><span class="ico">${icon(ico, 17)}</span><span class="lbl">${esc(t(key))}</span></a>`).join('\n      ')}
    </nav>
    <div class="side-foot">
      <div class="who">
        <span class="avatar">${esc((dv(lang, user.name) || '').trim().charAt(0))}</span>
        <span><b>${esc(dv(lang, user.name))}</b><i>${esc(dv(lang, user.job_title))}</i></span>
      </div>
      <form method="post" action="/logout"><button class="btn btn-quiet btn-sm" type="submit">${icon('logout', 15)}<span>${esc(t('common.logout'))}</span></button></form>
    </div>
  </aside>
  <div class="drawer-scrim" data-drawer-close></div>
  <div class="main">
    <header class="topbar">
      <button class="icon-btn drawer-btn" type="button" data-drawer-open aria-label="${esc(t('common.menu'))}">${icon('menu', 20)}</button>
      <h1>${esc(title)}</h1>
      <div class="topbar-actions">
        ${langSwitch({ t, lang, path })}
        <span class="user-chip"><span class="avatar">${esc((dv(lang, user.name) || '').trim().charAt(0))}</span><span class="uc-text">${esc(dv(lang, user.job_title))}</span></span>
      </div>
    </header>
    <div class="content">
      ${flash ? `<div class="alert alert-ok">${icon('check', 16)}<span>${esc(flash)}</span></div>` : ''}
      ${error ? `<div class="alert alert-error"><span>${esc(error)}</span></div>` : ''}
      ${content}
    </div>
  </div>
</div>
${confirmDialog(t)}${DRAWER_JS}`;
  return doc({ lang, t, title: `${title} · Help Desk Cloud`, description: title, body: shell, bodyClass: 'app' });
}

export function td(label, content, cls = '') {
  return `<td data-label="${esc(label)}"${cls ? ` class="${cls}"` : ''}>${content}</td>`;
}

export function kpi(t, labelKey, value, hintKey = '', tone = '') {
  return `<div class="kpi">
    <div class="kpi-label">${esc(t(labelKey))}</div>
    <div class="kpi-value">${value}</div>
    ${hintKey ? `<div class="kpi-hint ${tone}">${esc(t(hintKey))}</div>` : ''}
  </div>`;
}

export function confirmForm(action, t, question) {
  return `<form class="delete-form" method="post" action="${esc(action)}" data-confirm="${esc(question)}">
    <button class="btn btn-danger btn-sm" type="submit">${icon('trash', 14)}<span>${esc(t('common.delete'))}</span></button>
  </form>`;
}

export function statusChip(t, lang, value) {
  const GREEN = ['محلول', 'مغلق', 'منشور', 'مفعّل', 'متاح'];
  const AMBER = ['قيد الرد', 'بانتظار العميل', 'مرتفع', 'مسودة', 'في إجازة', 'متقدم'];
  const RED = ['عاجل', 'متوقف', 'مؤسسي'];
  const cls = GREEN.includes(value) ? 'ok' : AMBER.includes(value) ? 'warn' : RED.includes(value) ? 'bad' : 'neutral';
  return `<span class="chip chip-${cls}">${esc(dv(lang, value))}</span>`;
}

// Server-rendered confirm and notice pages: the words go through the
// dictionary and the page can be captured and reviewed. No JS dialog.
export function noticePage({ t, lang, user, title, heading, message, backHref = '/app', backLabel }) {
  const content = `<div class="notice-wrap"><section class="notice-card">
    <h1>${esc(heading)}</h1>
    <p>${esc(message)}</p>
    <p><a class="btn btn-quiet" href="${esc(backHref)}">${esc(backLabel || t('del.back'))}</a></p>
  </section></div>`;
  return adminShell({ t, lang, user, title, active: '', content, path: backHref });
}

export function confirmPage({ t, lang, user, title, heading, message, note = '', action, backHref = '/app', backLabel }) {
  const content = `<div class="notice-wrap"><section class="notice-card">
    <h1>${esc(heading)}</h1>
    <p>${esc(message)}</p>
    <p class="notice-lead">${esc(t('del.lead'))}${note ? ' ' + esc(note) : ''}</p>
    <form method="post" action="${esc(action)}" class="notice-actions">
      <button class="btn btn-danger-solid" type="submit">${esc(t('del.yes'))}</button>
      <a class="btn btn-quiet" href="${esc(backHref)}">${esc(backLabel || t('del.back'))}</a>
    </form>
  </section></div>`;
  return adminShell({ t, lang, user, title, active: '', content, path: backHref });
}


// The pager sits under the table it pages. Previous and next are the two
// controls that matter; the middle says which page of how many, and every link
// carries the current filters and the language.
export function pager({ t, lang, path, filters, page, pages }) {
  if (!pages || pages < 2) return '';
  const link = (target, label, cls) => `<a class="${cls}" href="${esc(pagerHref(path, filters, lang, target))}"${target === page ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const prev = page > 1
    ? link(page - 1, t('pager.prev'), 'btn btn-sm btn-quiet')
    : `<span class="btn btn-sm btn-quiet is-off" aria-disabled="true">${esc(t('pager.prev'))}</span>`;
  const next = page < pages
    ? link(page + 1, t('pager.next'), 'btn btn-sm btn-quiet')
    : `<span class="btn btn-sm btn-quiet is-off" aria-disabled="true">${esc(t('pager.next'))}</span>`;
  const nums = [];
  for (let n = 1; n <= pages; n++) {
    if (pages > 7 && n > 2 && n < pages - 1 && Math.abs(n - page) > 1) {
      if (nums[nums.length - 1] !== '…') nums.push('…');
      continue;
    }
    nums.push(n === page ? `<span class="pager-num is-on" aria-current="page">${num(lang, n)}</span>` : `<a class="pager-num" href="${esc(pagerHref(path, filters, lang, n))}">${num(lang, n)}</a>`);
  }
  return `<nav class="pager" aria-label="${esc(t('pager.label'))}">
    ${prev}
    <span class="pager-mid">${nums.join('')}<span class="pager-count">${esc(t('pager.page'))} ${num(lang, page)} ${esc(t('pager.of'))} ${num(lang, pages)}</span></span>
    ${next}
  </nav>`;
}
