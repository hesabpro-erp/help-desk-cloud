import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, all, isSeeded, setSetting } from './src/db.js';
import { seedDatabase } from './src/seed.js';
import { hashPassword, verifyPassword, signSession, readSession } from './src/auth.js';
import * as q from './src/queries.js';
import { ctxFor, resolveLang, LANG_COOKIE } from './src/i18n.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import * as admin from './src/views/admin.js';
import { agentApp, clientApp, accountPage } from './src/views/mobile.js';
import { noticePage, confirmPage, doc, esc } from './src/views/layout.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) { seedDatabase(); console.log('seeded demo database'); }

const MIME = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}
function currentUser(req) {
  const session = readSession(parseCookies(req.headers.cookie || '').hd_session);
  if (!session) return null;
  return one('SELECT * FROM users WHERE id = ?', session.uid) || null;
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => resolve(new URLSearchParams(raw)));
    req.on('error', reject);
  });
}
const redirect = (res, location, headers = {}) => { res.writeHead(302, { Location: location, ...headers }); res.end(); };
const sendHtml = (res, html, status = 200) => { res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); };

// Nothing from the exception reaches the page: it is logged here, and the
// operator gets a titled page with one sentence.
function failure(res, t, lang, user, err) {
  console.error(err);
  const msg = String((err && err.message) || '');
  const linked = /FOREIGN KEY/i.test(msg);
  const duplicate = /UNIQUE/i.test(msg);
  const notAllowed = /CHECK/i.test(msg);
  const lead = linked ? t('del.failed_lead') : duplicate ? t('del.dup_lead') : notAllowed ? t('del.check_lead') : t('del.generic_lead');
  const status = linked || duplicate || notAllowed ? 409 : 500;
  const heading = t('del.failed_title');
  const body = user
    ? noticePage({ t, lang, user, title: heading, heading, message: lead, backHref: '/app' })
    : doc({ lang, t, title: `${heading} · ${t('brand.name')}`, body: `<main class="section"><h1>${esc(heading)}</h1><p>${esc(lead)}</p><p><a class="btn" href="/">${esc(t('nf.home'))}</a></p></main>` });
  sendHtml(res, body, status);
}

function notFoundPage({ t, lang, user, backHref = '/app', backLabel, heading = t('del.notfound_title'), message = t('del.notfound_lead') }) {
  return user
    ? noticePage({ t, lang, user, title: heading, heading, message, backHref, backLabel })
    : doc({ lang, t, title: `${heading} · ${t('brand.name')}`, body: `<main class="section"><h1>${esc(heading)}</h1><p>${esc(message)}</p><p><a class="btn" href="/">${esc(t('nf.home'))}</a></p></main>` });
}

function blockedPage({ t, lang, user, message, backHref = '/app', backLabel }) {
  return noticePage({ t, lang, user, title: t('del.blocked_title'), heading: t('del.blocked_title'), message, backHref, backLabel });
}

function serveStatic(req, res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const body = fs.readFileSync(file);
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': path.extname(file) === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=60', 'Content-Length': body.length });
  res.end(body);
  return true;
}
function homeFor(user) {
  if (!user) return '/login';
  if (user.role === 'agent') return '/m/agent';
  if (user.role === 'client') return '/m/client';
  return '/app';
}
function setSession(user) {
  const token = signSession({ uid: user.id, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 });
  return `hd_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;
}
const pagePath = (pathname, url) => pathname + (url.search || '');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);
  const cookies = parseCookies(req.headers.cookie || '');
  const lang = resolveLang(cookies[LANG_COOKIE], url.searchParams.get('lang'));
  const { t } = ctxFor(lang);
  const langParam = url.searchParams.get('lang');
  const langCookie = (langParam === 'ar' || langParam === 'en') ? `${LANG_COOKIE}=${langParam}; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 365}` : '';
  if (langCookie && cookies[LANG_COOKIE] !== langParam) res.setHeader('Set-Cookie', langCookie);

  const flash = url.searchParams.get('msg') ? t(url.searchParams.get('msg')) : '';
  const error = url.searchParams.get('err') ? t(url.searchParams.get('err')) : '';

  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, tickets: one('SELECT count(*) AS n FROM tickets').n, open: one("SELECT count(*) AS n FROM tickets WHERE status IN ('مفتوح','قيد الرد')").n, users: one('SELECT count(*) AS n FROM users').n }));
    return;
  }
  if (serveStatic(req, res, pathname)) return;

  const user = currentUser(req);
  const page = pagePath(pathname, url);

  try {
    if (pathname.startsWith('/lang/') && req.method === 'GET') {
      const code = pathname.split('/').pop();
      const next = url.searchParams.get('next') || '/';
      const safe = next.startsWith('/') ? next : '/';
      if (code === 'ar' || code === 'en') {
        redirect(res, safe, { 'Set-Cookie': `${LANG_COOKIE}=${code}; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 365}` });
        return;
      }
      redirect(res, safe);
      return;
    }

    if (pathname === '/' && req.method === 'GET') {
      sendHtml(res, landingPage({ t, lang, kpis: q.kpis(), series: q.dailySeries(14), featured: q.featuredArticles(4), settings: q.settingsMap() }));
      return;
    }
    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ t, lang, kpis: q.kpis(), next: url.searchParams.get('next') || '' }));
      return;
    }
    if (pathname === '/login' && req.method === 'POST') {
      const b = await readBody(req);
      const email = String(b.get('email') || '').trim().toLowerCase();
      const found = one('SELECT * FROM users WHERE lower(email) = ?', email);
      if (!found || !verifyPassword(String(b.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ t, lang, error: t('login.err'), kpis: q.kpis(), email }), 401);
        return;
      }
      redirect(res, b.get('next') || homeFor(found), { 'Set-Cookie': langCookie ? [setSession(found), langCookie] : setSession(found) });
      return;
    }
    if (pathname.startsWith('/login/demo/') && req.method === 'GET') {
      const target = one('SELECT * FROM users WHERE role = ?', pathname.split('/').pop());
      if (!target) return redirect(res, '/login');
      redirect(res, homeFor(target), { 'Set-Cookie': setSession(target) });
      return;
    }
    if (pathname === '/logout') {
      redirect(res, '/', { 'Set-Cookie': 'hd_session=; Path=/; HttpOnly; Max-Age=0' });
      return;
    }

    if (pathname.startsWith('/app')) {
      if (!user) return redirect(res, `/login?next=${encodeURIComponent(pathname)}`);
      if (user.role !== 'admin') return redirect(res, homeFor(user));

      if (pathname === '/app') {
        sendHtml(res, admin.dashboardPage({
          t, lang, user, kpis: q.kpis(), series: q.dailySeries(14), cats: q.categoryStats(),
          priorities: q.prioritySplit(), recent: q.tickets({ limit: 6 }).rows, sla: q.slaRows(), flash, path: page,
        }));
        return;
      }

      if (pathname === '/app/inbox' && req.method === 'GET') {
        const filters = { q: url.searchParams.get('q') || '', status: url.searchParams.get('status') || '', category: url.searchParams.get('category') || '', priority: url.searchParams.get('priority') || '', page: url.searchParams.get('p') || '1' };
        const found = q.tickets(filters, lang);
        sendHtml(res, admin.inboxPage({
          t, lang, user, rows: found.rows, total: found.total, opts: q.filterOptions(), filters,
          customers: q.customerRows(), agents: q.agentsAll(), flash, error, path: page,
        }));
        return;
      }
      if (pathname === '/app/tickets' && req.method === 'POST') {
        const b = await readBody(req);
        const subject = String(b.get('subject') || '').trim();
        const customerId = String(b.get('customer_id') || '');
        if (!subject || !customerId) return redirect(res, '/app/inbox?err=inbox.err');
        const id = q.createTicket({
          subject, customer_id: customerId, agent_id: b.get('agent_id'),
          channel: String(b.get('channel') || 'بريد'), priority: String(b.get('priority') || 'عادي'),
          category: String(b.get('category') || 'أخرى'),
        });
        const body = String(b.get('body') || '').trim();
        const cust = q.customerById(Number(customerId));
        if (body) q.createMessage(Number(id), 'عميل', cust ? cust.name : '', body);
        return redirect(res, `/app/ticket?id=${id}&msg=inbox.created_msg`);
      }
      const del = pathname.match(/^\/app\/tickets\/(\d+)\/delete$/);
      if (del) {
        const id = Number(del[1]);
        const ticket = q.ticketById(id);
        const back = { backHref: '/app/inbox', backLabel: t('inbox.title') };
        if (!ticket) return sendHtml(res, notFoundPage({ t, lang, user, ...back }), 404);
        if (req.method === 'POST') {
          q.deleteTicket(id);
          return redirect(res, '/app/inbox?msg=inbox.deleted_msg');
        }
        // The messages and the survey row are the ticket's own children, so
        // they go with it; nothing else points at a ticket.
        const n = one('SELECT count(*) AS n FROM messages WHERE ticket_id = ?', id).n;
        const note = n === 1 ? t('del.ticket_children_1') : t('del.ticket_children').replace('{n}', String(n));
        return sendHtml(res, confirmPage({ t, lang, user, title: t('del.title'), heading: t('del.title'), message: `${t('ticket.delete_q')} — \u2066${ticket.ref}\u2069`, note, action: `/app/tickets/${id}/delete`, ...back }));
      }
      const customerDelete = pathname.match(/^\/app\/customers\/(\d+)\/delete$/);
      if (customerDelete) {
        const id = Number(customerDelete[1]);
        const row = one('SELECT * FROM customers WHERE id = ?', id);
        const back = { backHref: '/app/customers', backLabel: t('customers.title') };
        if (!row) return sendHtml(res, notFoundPage({ t, lang, user, ...back }), 404);
        const linked = q.customerDependents(id);
        if (linked > 0) {
          const message = t('del.customer_blocked').replace('{name}', row.name).replace('{n}', String(linked));
          return sendHtml(res, blockedPage({ t, lang, user, message, ...back }), 409);
        }
        if (req.method === 'POST') {
          q.deleteCustomer(id);
          return redirect(res, '/app/customers?msg=customers.deleted');
        }
        return sendHtml(res, confirmPage({ t, lang, user, title: t('del.title'), heading: t('del.title'), message: `${t('customers.delete_q')} — ${row.name}`, action: `/app/customers/${id}/delete`, ...back }));
      }
      const articleDelete = pathname.match(/^\/app\/knowledge\/(\d+)\/delete$/);
      if (articleDelete) {
        const id = Number(articleDelete[1]);
        const row = one('SELECT * FROM articles WHERE id = ?', id);
        const back = { backHref: '/app/knowledge', backLabel: t('kb.title') };
        if (!row) return sendHtml(res, notFoundPage({ t, lang, user, ...back }), 404);
        if (req.method === 'POST') {
          q.deleteArticle(id);
          return redirect(res, '/app/knowledge?msg=kb.deleted');
        }
        return sendHtml(res, confirmPage({ t, lang, user, title: t('del.title'), heading: t('del.title'), message: `${t('kb.delete_q')} — ${row.ref}`, action: `/app/knowledge/${id}/delete`, ...back }));
      }
      const macroDelete = pathname.match(/^\/app\/macros\/(\d+)\/delete$/);
      if (macroDelete) {
        const id = Number(macroDelete[1]);
        const row = one('SELECT * FROM macros WHERE id = ?', id);
        const back = { backHref: '/app/macros', backLabel: t('macros.title') };
        if (!row) return sendHtml(res, notFoundPage({ t, lang, user, ...back }), 404);
        if (req.method === 'POST') {
          q.deleteMacro(id);
          return redirect(res, '/app/macros?msg=macros.deleted');
        }
        return sendHtml(res, confirmPage({ t, lang, user, title: t('del.title'), heading: t('del.title'), message: `${t('macros.delete_q')} — ${row.title}`, action: `/app/macros/${id}/delete`, ...back }));
      }
      if (pathname === '/app/ticket') {
        const ticket = q.ticketById(Number(url.searchParams.get('id') || 0));
        if (!ticket) return redirect(res, '/app/inbox');
        sendHtml(res, admin.ticketPage({ t, lang, user, ticket, flash, error, path: page }));
        return;
      }
      const reply = pathname.match(/^\/app\/tickets\/(\d+)\/reply$/);
      if (reply && req.method === 'POST') {
        const b = await readBody(req);
        const body = String(b.get('body') || '').trim();
        const id = Number(reply[1]);
        if (!body) return redirect(res, `/app/ticket?id=${id}&err=ticket.err_reply`);
        q.createMessage(id, 'فريق', user.name, body);
        return redirect(res, `/app/ticket?id=${id}&msg=ticket.replied`);
      }

      if (pathname === '/app/customers') { sendHtml(res, admin.customersPage({ t, lang, user, rows: q.customerRows(), path: page })); return; }
      if (pathname === '/app/team') { sendHtml(res, admin.teamPage({ t, lang, user, rows: q.team(), path: page })); return; }
      if (pathname === '/app/sla') { sendHtml(res, admin.slaPage({ t, lang, user, rows: q.slaRows(), path: page })); return; }
      if (pathname === '/app/knowledge') {
        const filters = { q: url.searchParams.get('q') || '', category: url.searchParams.get('category') || '', status: url.searchParams.get('status') || '', page: url.searchParams.get('p') || '1' };
        const found = q.articles(filters, lang);
        sendHtml(res, admin.knowledgePage({ t, lang, user, rows: found.rows, total: found.total, stats: q.articleStats(), opts: { categories: q.filterOptions().categories }, filters, path: page }));
        return;
      }
      if (pathname === '/app/macros') { sendHtml(res, admin.macrosPage({ t, lang, user, rows: q.macros(), path: page })); return; }
      if (pathname === '/app/automation') { sendHtml(res, admin.automationPage({ t, lang, user, rows: q.automations(), path: page })); return; }
      if (pathname === '/app/csat') { sendHtml(res, admin.csatPage({ t, lang, user, data: q.csatData(), rows: q.csatRows(12), path: page })); return; }
      if (pathname === '/app/reports') { sendHtml(res, admin.reportsPage({ t, lang, user, data: q.reportData(), path: page })); return; }

      if (pathname === '/app/admin' && req.method === 'GET') {
        sendHtml(res, admin.adminPage({ t, lang, user, accounts: q.userList(), settings: q.settingsMap(), flash, error, path: page }));
        return;
      }
      if (pathname === '/app/admin' && req.method === 'POST') {
        const b = await readBody(req);
        for (const key of ['brand_name', 'support_email', 'support_phone']) if (b.has(key)) setSetting(key, String(b.get(key) || ''));
        return redirect(res, '/app/admin?msg=admin.saved');
      }
      if (pathname === '/app/admin/users' && req.method === 'POST') {
        const b = await readBody(req);
        const name = String(b.get('name') || '').trim();
        const email = String(b.get('email') || '').trim().toLowerCase();
        const password = String(b.get('password') || '');
        const role = ['admin', 'agent', 'client'].includes(String(b.get('role'))) ? String(b.get('role')) : 'admin';
        if (!name || !email || !password) return redirect(res, '/app/admin?err=admin.err_fields');
        if (password.length < 8) return redirect(res, '/app/admin?err=admin.err_password');
        if (q.userByEmail(email)) return redirect(res, '/app/admin?err=admin.err_email');
        q.createUser({ name, email, role, password_hash: hashPassword(password), job_title: String(b.get('job_title') || '').trim() || (role === 'admin' ? 'مديرة الدعم' : role === 'agent' ? 'موظف دعم' : 'عميل') });
        return redirect(res, '/app/admin?msg=admin.added');
      }
      const delUser = pathname.match(/^\/app\/admin\/users\/(\d+)\/delete$/);
      if (delUser) {
        const id = Number(delUser[1]);
        const target = one('SELECT * FROM users WHERE id = ?', id);
        const back = { backHref: '/app/admin', backLabel: t('admin.title') };
        if (!target) return sendHtml(res, notFoundPage({ t, lang, user, ...back }), 404);
        if (id === user.id) return sendHtml(res, blockedPage({ t, lang, user, message: t('admin.err_self'), ...back }), 409);
        if (target.role === 'admin' && q.countAdmins() <= 1) return sendHtml(res, blockedPage({ t, lang, user, message: t('admin.err_last_admin'), ...back }), 409);
        if (req.method === 'POST') {
          q.deleteUser(id);
          return redirect(res, '/app/admin?msg=admin.deleted');
        }
        return sendHtml(res, confirmPage({ t, lang, user, title: t('del.title'), heading: t('del.title'), message: `${t('admin.delete_q')} — \u2066${target.email}\u2069`, action: `/app/admin/users/${id}/delete`, ...back }));
      }
      sendHtml(res, user ? notFoundPage({ t, lang, user, heading: t('nf.title'), message: t('nf.lead'), backHref: '/app', backLabel: t('del.back') }) : doc({ lang, t, title: `${t('nf.title')} · ${t('brand.name')}`, body: `<main class="section"><h1>${esc(t('nf.title'))}</h1><p>${esc(t('nf.lead'))}</p><p><a class="btn" href="/app">${esc(t('del.back'))}</a></p></main>` }), 404);
      return;
    }

    if (pathname.startsWith('/m/agent')) {
      if (!user) return redirect(res, '/login?next=/m/agent');
      if (user.role !== 'agent') return redirect(res, homeFor(user));
      if (pathname === '/m/agent/reply' && req.method === 'POST') {
        const b = await readBody(req);
        const id = Number(b.get('ticket_id') || 0);
        const body = String(b.get('body') || '').trim();
        if (id && body) q.createMessage(id, 'فريق', user.name, body);
        return redirect(res, '/m/agent?msg=m.sent');
      }
      if (pathname === '/m/agent/account') {
        sendHtml(res, accountPage({ t, lang, user, role: 'agent', extra: { phone: user.phone }, path: page }));
        return;
      }
      const payload = q.agentPayload(user.agent_id || 1);
      sendHtml(res, agentApp({ t, lang, ...payload, flash, path: page }));
      return;
    }

    if (pathname.startsWith('/m/client')) {
      if (!user) return redirect(res, '/login?next=/m/client');
      if (user.role !== 'client') return redirect(res, homeFor(user));
      if (pathname === '/m/client/ticket' && req.method === 'POST') {
        const b = await readBody(req);
        const subject = String(b.get('subject') || '').trim();
        const body = String(b.get('body') || '').trim();
        const custId = user.customer_id || 1;
        if (subject) {
          const id = q.createTicket({ subject, customer_id: custId, agent_id: null, channel: 'الموقع', priority: 'عادي', category: 'أخرى' });
          if (body) q.createMessage(Number(id), 'عميل', user.name, body);
        }
        return redirect(res, '/m/client?msg=m.created');
      }
      if (pathname === '/m/client/account') {
        sendHtml(res, accountPage({ t, lang, user, role: 'client', extra: { phone: user.phone }, path: page }));
        return;
      }
      const payload = q.clientPayload(user.customer_id || 1);
      sendHtml(res, clientApp({ t, lang, ...payload, flash, path: page }));
      return;
    }

    sendHtml(res, user ? notFoundPage({ t, lang, user, heading: t('nf.title'), message: t('nf.lead'), backHref: '/app', backLabel: t('del.back') }) : doc({ lang, t, title: `${t('nf.title')} · ${t('brand.name')}`, body: `<main class="section"><h1>${esc(t('nf.title'))}</h1><p>${esc(t('nf.lead'))}</p><p><a class="btn" href="/app">${esc(t('del.back'))}</a></p></main>` }), 404);
  } catch (e) {
    failure(res, t, lang, user, e);
  }
});

server.listen(PORT, () => console.log(`Help Desk Cloud on http://localhost:${PORT}`));
