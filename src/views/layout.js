import { getSetting } from '../db.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function doc({ title, description = '', body, bodyClass = '' }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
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
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  bolt: '<path d="M12 3v6l5 3-5 3v6"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  bug: '<circle cx="12" cy="13" r="5"/><path d="M12 8V5M8 6l1.5 2M16 6l-1.5 2M6 13H3M21 13h-3M7 18l-2 2M17 18l2 2"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};

export function icon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

export function globeIcon() {
  return `<svg class="globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>`;
}

export const BRAND = 'دعم كلاود';

export function publicNav({ active = '' } = {}) {
  const links = [['/', 'الرئيسية'], ['/#tickets', 'التذاكر'], ['/#knowledge', 'المعرفة'], ['/#team', 'الفريق'], ['/#pricing', 'الأسعار']];
  return `<header class="nav">
  <div class="nav-inner">
    <a class="brand" href="/">${BRAND}</a>
    <nav class="nav-links">
      ${links.map(([href, label]) => `<a href="${href}"${active === label ? ' class="on"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <div class="nav-actions">
      <span class="lang-pill">${globeIcon()}<span>عربي | EN</span></span>
      <a class="btn btn-cta" href="/login">ابدأ مجانًا</a>
    </div>
  </div>
</header>`;
}

export function publicFooter() {
  return `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div class="brand" style="margin:0 0 8px;font-size:20px">${BRAND}</div>
      <p style="color:#5f6785;font-size:13.5px;max-width:300px">نظام مكتب مساعدة: صندوق تذاكر موحّد، اتفاقيات خدمة، قاعدة معرفة، ردود جاهزة وتقارير — على الكمبيوتر والموبايل.</p>
    </div>
    <div><h4>المنصة</h4><ul><li><a href="/#tickets">التذاكر</a></li><li><a href="/#knowledge">قاعدة المعرفة</a></li><li><a href="/#pricing">الأسعار</a></li><li><a href="/login">تسجيل الدخول</a></li></ul></div>
    <div><h4>التواصل</h4><ul><li>${esc(getSetting('support_email', 'support@daamcloud.app'))}</li><li>${esc(getSetting('support_phone', '0100 774 2211'))}</li><li>${esc(getSetting('work_hours', '٩ ص — ٦ م'))}</li></ul></div>
    <div><h4>الدعم</h4><ul><li>دليل الاستخدام</li><li>الأسئلة الشائعة</li><li>اتفاقية الخدمة</li></ul></div>
  </div>
  <div class="note">${esc(getSetting('footer_note', 'بيانات تجريبية للعرض.'))} · © 2026 ${BRAND}</div>
</footer>`;
}

const NAV = [
  ['/app', 'البوابة', 'home'],
  ['/app/inbox', 'صندوق الوارد', 'inbox'],
  ['/app/sla', 'اتفاقية الخدمة', 'clock'],
  ['/app/knowledge', 'قاعدة المعرفة', 'book'],
  ['/app/macros', 'الردود الجاهزة', 'chat'],
  ['/app/automation', 'الأتمتة', 'zap'],
  ['/app/csat', 'رضا العملاء', 'star'],
  ['/app/team', 'الفريق', 'users'],
  ['/app/reports', 'التقارير', 'chart'],
  ['/app/admin', 'الإدارة', 'shield'],
];

export function adminShell({ user, title, active, content, flash = '', error = '' }) {
  const shell = `<div class="shell">
  <aside class="sidebar">
    <div class="side-brand">${BRAND}</div>
    <nav class="side-nav">
      ${NAV.map(([href, label, ico]) => `<a href="${href}"${href === active ? ' class="active"' : ''}><span class="ico">${icon(ico, 16)}</span><span class="lbl">${label}</span></a>`).join('\n      ')}
    </nav>
    <div class="side-foot">
      <div class="who">${esc(user.name)}</div>
      <div>${esc(user.job_title)}</div>
      <form method="post" action="/logout" style="margin-top:8px">
        <button class="btn btn-sm btn-outline" type="submit" style="width:100%">تسجيل الخروج</button>
      </form>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <h1>${esc(title)}</h1>
      <span class="spacer"></span>
      <button class="icon-btn" type="button" title="التنبيهات">${icon('bell', 18)}<span class="dot">5</span></button>
      <span class="lang-pill">${globeIcon()}<span>عربي | EN</span></span>
      <span class="user-chip"><span class="avatar">${icon('user', 15)}</span>${esc(user.job_title)}</span>
    </header>
    <div class="content">
      ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      ${content}
    </div>
  </div>
</div>`;
  return doc({ title: `${title} · ${BRAND}`, description: title, body: shell });
}
