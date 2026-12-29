import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, all, run, isSeeded, setSetting } from './src/db.js';
import { seedDatabase } from './src/seed.js';
import { verifyPassword, signSession, readSession } from './src/auth.js';
import * as q from './src/queries.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import * as admin from './src/views/admin.js';
import { agentApp, clientApp } from './src/views/mobile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) {
  seedDatabase();
  console.log('seeded demo database');
}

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

const NOW = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

const redirect = (res, location, headers = {}) => { res.writeHead(302, { Location: location, ...headers }); res.end(); };
const sendHtml = (res, html, status = 200) => { res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); };

function serveStatic(req, res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const body = fs.readFileSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': path.extname(file) === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
    'Content-Length': body.length,
  });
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

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);
  const msg = url.searchParams.get('msg') || '';
  const err = url.searchParams.get('err') || '';

  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, tickets: one('SELECT count(*) AS n FROM tickets').n, open: q.kpis().open }));
    return;
  }

  if (serveStatic(req, res, pathname)) return;

  const user = currentUser(req);

  try {
    if (pathname === '/' && req.method === 'GET') {
      sendHtml(res, landingPage({ kpis: q.kpis(), series: q.dailySeries(14), articles: q.featuredArticles(6), team: q.team() }));
      return;
    }

    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ kpis: q.kpis(), next: url.searchParams.get('next') || '' }));
      return;
    }
    if (pathname === '/login' && req.method === 'POST') {
      const b = await readBody(req);
      const email = String(b.get('email') || '').trim().toLowerCase();
      const found = one('SELECT * FROM users WHERE lower(email) = ?', email);
      if (!found || !verifyPassword(String(b.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', kpis: q.kpis() }), 401);
        return;
      }
      redirect(res, b.get('next') || homeFor(found), { 'Set-Cookie': setSession(found) });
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
        const near = all(`SELECT t.*, c.name AS customer, c.photo AS customer_photo FROM tickets t
          JOIN customers c ON c.id = t.customer_id WHERE t.status IN ('مفتوح','قيد الرد')
          ORDER BY t.created_at DESC LIMIT 4`);
        sendHtml(res, admin.dashboardPage({
          user, kpis: q.kpis(), series: q.dailySeries(14), stats: q.ticketStats(), activity: q.activityFeed(),
          recent: q.tickets({ status: 'مفتوح', limit: 6 }).concat(q.tickets({ status: 'قيد الرد', limit: 4 })), sla: q.slaRows(), flash: msg,
        }));
        return;
      }
      if (pathname === '/app/inbox') {
        const filters = { q: url.searchParams.get('q') || '', status: url.searchParams.get('status') || '', category: url.searchParams.get('category') || '', priority: url.searchParams.get('priority') || '' };
        sendHtml(res, admin.inboxPage({ user, rows: q.tickets({ ...filters, limit: 40 }), stats: q.ticketStats(), opts: q.filterOptions(), filters }));
        return;
      }
      if (pathname === '/app/ticket') {
        const t = q.ticketById(Number(url.searchParams.get('id') || 0));
        if (!t) return sendHtml(res, '<p>التذكرة غير موجودة</p>', 404);
        sendHtml(res, admin.ticketPage({ user, t }));
        return;
      }
      if (pathname === '/app/ticket/reply' && req.method === 'POST') {
        const b = await readBody(req);
        const id = Number(b.get('id') || 0);
        const body = String(b.get('body') || '').trim();
        if (id && body) {
          run('INSERT INTO messages (ticket_id,side,author,body,created_at) VALUES (?,?,?,?,?)', id, 'فريق', user.name, body.slice(0, 600), NOW());
          run('UPDATE tickets SET status = ? WHERE id = ?', b.get('close') ? 'محلول' : 'قيد الرد', id);
        }
        redirect(res, `/app/ticket?id=${id}&msg=` + encodeURIComponent('تم إرسال الرد'));
        return;
      }
      if (pathname === '/app/sla') {
        const near = all(`SELECT t.*, c.name AS customer, c.photo AS customer_photo FROM tickets t
          JOIN customers c ON c.id = t.customer_id WHERE t.status IN ('مفتوح','قيد الرد') AND t.priority IN ('عاجل','مرتفع')
          ORDER BY t.created_at LIMIT 5`);
        sendHtml(res, admin.slaPage({ user, rows: q.slaRows(), stats: { near } }));
        return;
      }
      if (pathname === '/app/knowledge') {
        const filters = { q: url.searchParams.get('q') || '', category: url.searchParams.get('category') || '', status: url.searchParams.get('status') || '' };
        sendHtml(res, admin.knowledgePage({ user, rows: q.articles({ ...filters, limit: 40 }), stats: q.articleStats(), filters, opts: { categories: q.filterOptions().categories } }));
        return;
      }
      if (pathname === '/app/macros') { sendHtml(res, admin.macrosPage({ user, rows: q.macros() })); return; }
      if (pathname === '/app/automation') { sendHtml(res, admin.automationPage({ user, rows: q.automations() })); return; }
      if (pathname === '/app/csat') { sendHtml(res, admin.csatPage({ user, data: q.csatData(), rows: q.csatRows(12) })); return; }
      if (pathname === '/app/team') { sendHtml(res, admin.teamPage({ user, rows: q.team() })); return; }
      if (pathname === '/app/reports') { sendHtml(res, admin.reportsPage({ user, data: q.reportData() })); return; }
      if (pathname === '/app/admin' && req.method === 'GET') {
        sendHtml(res, admin.adminPage({ user, settings: q.brandSettings(), accounts: all('SELECT * FROM users ORDER BY id'), flash: msg, error: err }));
        return;
      }
      if (pathname === '/app/admin' && req.method === 'POST') {
        const b = await readBody(req);
        for (const key of ['brand_name', 'support_phone', 'support_email', 'work_hours', 'csat_target']) if (b.has(key)) setSetting(key, String(b.get(key) || ''));
        redirect(res, '/app/admin?msg=' + encodeURIComponent('تم حفظ الإعدادات'));
        return;
      }
      sendHtml(res, '<p>الصفحة غير موجودة</p>', 404);
      return;
    }

    if (pathname.startsWith('/m/agent')) {
      if (!user) return redirect(res, '/login?next=/m/agent');
      if (user.role !== 'agent') return redirect(res, homeFor(user));
      if (pathname === '/m/agent/reply' && req.method === 'POST') {
        const b = await readBody(req);
        const mine = q.agentPayload(user.agent_id || 1).mine;
        if (mine[0]) {
          run('INSERT INTO messages (ticket_id,side,author,body,created_at) VALUES (?,?,?,?,?)',
            mine[0].id, 'فريق', user.name, String(b.get('body') || 'رد من التطبيق').slice(0, 600), NOW());
          run('UPDATE tickets SET status = ? WHERE id = ?', b.get('close') ? 'محلول' : 'قيد الرد', mine[0].id);
        }
        redirect(res, '/m/agent?msg=' + encodeURIComponent('تم إرسال الرد على التذكرة الأولى'));
        return;
      }
      sendHtml(res, agentApp({ user, ...q.agentPayload(user.agent_id || 1), flash: msg }));
      return;
    }

    if (pathname.startsWith('/m/client')) {
      if (!user) return redirect(res, '/login?next=/m/client');
      if (user.role !== 'client') return redirect(res, homeFor(user));
      if (pathname === '/m/client/ticket' && req.method === 'POST') {
        const b = await readBody(req);
        const subject = String(b.get('subject') || '').trim();
        if (subject) {
          const n = one('SELECT coalesce(max(id),0) AS m FROM tickets').m;
          run(`INSERT INTO tickets (ref,subject,customer_id,agent_id,channel,priority,status,category,created_at,first_response_min,resolved_at,satisfaction,photo)
            VALUES (?,?,?,?,?,?,?,?,?,NULL,NULL,NULL,?)`,
            `HD-${2600 + n + 1}`, subject.slice(0, 90), user.customer_id || 1, 1, 'الموقع', 'عادي', 'مفتوح', String(b.get('category') || 'أخرى'), NOW(), 'cat-kb.jpg');
        }
        redirect(res, '/m/client?msg=' + encodeURIComponent('تم فتح التذكرة، وسيتم الرد خلال ساعة عمل'));
        return;
      }
      sendHtml(res, clientApp({ user, ...q.clientPayload(user.customer_id || 1), flash: msg }));
      return;
    }

    sendHtml(res, '<p>الصفحة غير موجودة</p>', 404);
  } catch (e) {
    console.error(e);
    sendHtml(res, '<p>حدث خطأ غير متوقع</p>', 500);
  }
});

server.listen(PORT, () => console.log(`Help Desk Cloud on http://localhost:${PORT}`));
