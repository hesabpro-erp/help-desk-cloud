import { all, one, run, db } from './db.js';
import { isoDate } from './format.js';
import { search } from './search.js';

export function kpis() {
  const open = one("SELECT count(*) AS n FROM tickets WHERE status IN ('مفتوح','قيد الرد')").n;
  const waiting = one("SELECT count(*) AS n FROM tickets WHERE status = 'بانتظار العميل'").n;
  const fr = one('SELECT round(avg(first_response_min)) AS v FROM tickets WHERE first_response_min IS NOT NULL').v;
  const csat = one('SELECT round(100.0 * sum(CASE WHEN score >= 4 THEN 1 ELSE 0 END) / count(*)) AS v FROM csat').v;
  const arts = one("SELECT count(*) AS n FROM articles WHERE status = 'منشور'").n;
  const today = one("SELECT count(*) AS n FROM tickets WHERE date(created_at) = date('now','localtime')").n;
  return { open, waiting, first_response: fr, csat, articles: arts, today };
}

export function dailySeries(days = 14) {
  const rows = all(`SELECT date(created_at) AS day, count(*) AS n FROM tickets
    WHERE date(created_at) >= date('now','localtime', ?) GROUP BY 1 ORDER BY 1`, `-${days - 1} days`);
  const closed = all(`SELECT date(resolved_at) AS day, count(*) AS n FROM tickets
    WHERE resolved_at IS NOT NULL AND date(resolved_at) >= date('now','localtime', ?) GROUP BY 1`, `-${days - 1} days`);
  const map = new Map(rows.map((r) => [r.day, r.n]));
  const cmap = new Map(closed.map((r) => [r.day, r.n]));
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = isoDate(d);
    out.push({ day: key, created: map.get(key) || 0, closed: cmap.get(key) || 0 });
  }
  return out;
}

export function tickets({ status = '', category = '', priority = '', q = '', agent = '', limit = 60 } = {}, lang = 'ar') {
  const where = [];
  const args = [];
  if (status) { where.push('t.status = ?'); args.push(status); }
  if (category) { where.push('t.category = ?'); args.push(category); }
  if (priority) { where.push('t.priority = ?'); args.push(priority); }
  if (agent) { where.push('t.agent_id = ?'); args.push(agent); }
  const sql = `SELECT t.*, c.name AS customer, c.photo AS customer_photo, c.company, c.tier,
      a.name AS agent_name, a.photo AS agent_photo
    FROM tickets t JOIN customers c ON c.id = t.customer_id LEFT JOIN agents a ON a.id = t.agent_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY CASE t.priority WHEN 'عاجل' THEN 0 WHEN 'مرتفع' THEN 1 WHEN 'عادي' THEN 2 ELSE 3 END, t.created_at DESC`;
  const rows = all(sql, ...args);
  const matched = search(rows, q, lang, (t) => [t.ref, t.subject, t.customer, t.company, t.agent_name, t.channel, t.category, t.priority, t.status, t.created_at]);
  return { rows: matched, total: matched.length };
}

export function ticketStats() {
  return {
    open: one("SELECT count(*) AS n FROM tickets WHERE status = 'مفتوح'").n,
    replying: one("SELECT count(*) AS n FROM tickets WHERE status = 'قيد الرد'").n,
    waiting: one("SELECT count(*) AS n FROM tickets WHERE status = 'بانتظار العميل'").n,
    resolved: one("SELECT count(*) AS n FROM tickets WHERE status = 'محلول'").n,
    urgent: one("SELECT count(*) AS n FROM tickets WHERE priority = 'عاجل' AND status IN ('مفتوح','قيد الرد')").n,
  };
}

export function ticketById(id) {
  const t = one(`SELECT t.*, c.name AS customer, c.photo AS customer_photo, c.company, c.email AS customer_email,
      c.city, c.tier, a.name AS agent_name, a.photo AS agent_photo
    FROM tickets t JOIN customers c ON c.id = t.customer_id LEFT JOIN agents a ON a.id = t.agent_id WHERE t.id = ?`, id);
  if (!t) return null;
  t.messages = all('SELECT * FROM messages WHERE ticket_id = ? ORDER BY created_at, id', id);
  return t;
}

export function filterOptions() {
  return {
    statuses: ['مفتوح', 'قيد الرد', 'بانتظار العميل', 'محلول', 'مغلق'],
    categories: ['مشكلة دخول', 'استفسار دفع', 'خطأ بالتطبيق', 'طلب ميزة', 'أخرى'],
    priorities: ['عاجل', 'مرتفع', 'عادي', 'منخفض'],
  };
}

export function categoryStats() {
  return all(`SELECT category, count(*) AS n,
      sum(CASE WHEN status IN ('مفتوح','قيد الرد') THEN 1 ELSE 0 END) AS open
    FROM tickets GROUP BY category ORDER BY n DESC`);
}

export function slaRows() {
  return all('SELECT * FROM sla ORDER BY first_response_min');
}

export function articles({ q = '', category = '', status = '', limit = 40 } = {}, lang = 'ar') {
  const where = [];
  const args = [];
  if (category) { where.push('category = ?'); args.push(category); }
  if (status) { where.push('status = ?'); args.push(status); }
  const rows = all(`SELECT * FROM articles ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY views DESC`, ...args);
  const matched = search(rows, q, lang, (a) => [a.ref, a.title, a.category, a.status, a.updated_at, a.views]);
  return { rows: matched, total: matched.length };
}
export function articleStats() {
  return {
    total: one('SELECT count(*) AS n FROM articles').n,
    published: one("SELECT count(*) AS n FROM articles WHERE status = 'منشور'").n,
    views: one('SELECT sum(views) AS n FROM articles').n,
    helpful: one('SELECT sum(helpful) AS n FROM articles').n,
  };
}
export function featuredArticles(n = 6) {
  // one article per category first, so the strip does not read as four of the same
  const rows = all("SELECT * FROM articles WHERE status <> 'مسودة' ORDER BY views DESC").filter((r) => !r.title.includes('الجزء'));
  const seen = new Set();
  const out = [];
  for (const r of rows) { if (out.length >= n) break; if (seen.has(r.category)) continue; seen.add(r.category); out.push(r); }
  for (const r of rows) { if (out.length >= n) break; if (!out.some((x) => x.id === r.id)) out.push(r); }
  return out;
}

export function macros() { return all('SELECT * FROM macros ORDER BY uses DESC'); }
export function automations() { return all('SELECT * FROM automations ORDER BY runs DESC'); }
export function csatRows(limit = 14) {
  return all(`SELECT s.*, t.ref, t.subject, c.name AS customer, a.name AS agent_name
    FROM csat s JOIN tickets t ON t.id = s.ticket_id JOIN customers c ON c.id = t.customer_id
    LEFT JOIN agents a ON a.id = t.agent_id ORDER BY s.day DESC, s.id DESC LIMIT ?`, limit);
}
export function csatData() {
  const t = one('SELECT count(*) AS n, round(avg(score), 1) AS avg FROM csat');
  const good = one('SELECT count(*) AS n FROM csat WHERE score >= 4').n;
  const dist = all('SELECT score, count(*) AS n FROM csat GROUP BY score ORDER BY score DESC');
  const trend = all(`SELECT substr(day,1,7) AS m, round(100.0 * sum(CASE WHEN score >= 4 THEN 1 ELSE 0 END)/count(*)) AS pct, count(*) AS n
    FROM csat GROUP BY 1 ORDER BY 1 DESC LIMIT 4`);
  return { total: t.n, avg: t.avg, good, pct: Math.round((100 * good) / t.n), dist, trend };
}

export function team() {
  return all(`SELECT a.*,
      (SELECT count(*) FROM tickets t WHERE t.agent_id = a.id AND t.status IN ('مفتوح','قيد الرد')) AS open,
      (SELECT count(*) FROM tickets t WHERE t.agent_id = a.id AND t.status IN ('محلول','مغلق')) AS resolved,
      (SELECT round(avg(s.score),1) FROM csat s JOIN tickets t ON t.id = s.ticket_id WHERE t.agent_id = a.id) AS csat
    FROM agents a ORDER BY open DESC`);
}

export function reportData() {
  const perAgent = all(`SELECT a.name, a.photo, count(t.id) AS total,
      sum(CASE WHEN t.status IN ('محلول','مغلق') THEN 1 ELSE 0 END) AS resolved,
      round(avg(t.first_response_min),1) AS fr
    FROM agents a LEFT JOIN tickets t ON t.agent_id = a.id GROUP BY a.id ORDER BY total DESC`);
  const perChannel = all('SELECT channel, count(*) AS n FROM tickets GROUP BY channel ORDER BY n DESC');
  const perPriority = all(`SELECT priority, count(*) AS n,
      sum(CASE WHEN status IN ('مفتوح','قيد الرد') THEN 1 ELSE 0 END) AS open FROM tickets GROUP BY priority`);
  const monthly = all(`SELECT substr(created_at,1,7) AS m, count(*) AS created,
      sum(CASE WHEN status IN ('محلول','مغلق') THEN 1 ELSE 0 END) AS resolved
    FROM tickets GROUP BY 1 ORDER BY 1 DESC LIMIT 6`);
  return { perAgent, perChannel, perPriority, monthly, kpis: kpis() };
}

export function brandSettings() {
  return all('SELECT * FROM settings ORDER BY key');
}

export function activityFeed() {
  const cats = all(`SELECT category, count(*) AS n,
      sum(CASE WHEN priority = 'عاجل' THEN 1 ELSE 0 END) AS urgent,
      sum(CASE WHEN status = 'قيد الرد' THEN 1 ELSE 0 END) AS replying
    FROM tickets GROUP BY category ORDER BY n DESC LIMIT 3`);
  const arts = one("SELECT count(*) AS n FROM articles WHERE status = 'منشور'").n;
  return { cats, articles: arts };
}

export function agentPayload(agentId) {
  const mine = all(`SELECT t.*, c.name AS customer, c.photo AS customer_photo FROM tickets t
    JOIN customers c ON c.id = t.customer_id WHERE t.agent_id = ? AND t.status IN ('مفتوح','قيد الرد')
    ORDER BY CASE t.priority WHEN 'عاجل' THEN 0 WHEN 'مرتفع' THEN 1 ELSE 2 END, t.created_at DESC LIMIT 8`, agentId);
  const stats = {
    open: one("SELECT count(*) AS n FROM tickets WHERE agent_id = ? AND status IN ('مفتوح','قيد الرد')", agentId).n,
    today: one("SELECT count(*) AS n FROM tickets WHERE agent_id = ? AND date(created_at) = date('now','localtime')", agentId).n,
    fr: one('SELECT round(avg(first_response_min)) AS v FROM tickets WHERE agent_id = ?', agentId).v,
    csat: one('SELECT round(100.0*sum(CASE WHEN score>=4 THEN 1 ELSE 0 END)/count(*)) AS v FROM csat s JOIN tickets t ON t.id=s.ticket_id WHERE t.agent_id = ?', agentId).v,
  };
  return { mine, stats, macros: macros().slice(0, 4) };
}

export function clientPayload(customerId) {
  const mine = all(`SELECT t.*, a.name AS agent_name, a.photo AS agent_photo FROM tickets t
    LEFT JOIN agents a ON a.id = t.agent_id WHERE t.customer_id = ? ORDER BY t.created_at DESC LIMIT 6`, customerId);
  const stats = {
    open: one("SELECT count(*) AS n FROM tickets WHERE customer_id = ? AND status IN ('مفتوح','قيد الرد','بانتظار العميل')", customerId).n,
    resolved: one("SELECT count(*) AS n FROM tickets WHERE customer_id = ? AND status IN ('محلول','مغلق')", customerId).n,
    articles: one("SELECT count(*) AS n FROM articles WHERE status='منشور'").n,
  };
  return { mine, stats, articles: featuredArticles(3) };
}

// ---- round two additions ------------------------------------------------
import { run as _run } from './db.js';

export function customerRows() {
  return all(`SELECT c.*, (SELECT count(*) FROM tickets t WHERE t.customer_id = c.id) AS total,
      (SELECT count(*) FROM tickets t WHERE t.customer_id = c.id AND t.status IN ('مفتوح','قيد الرد','بانتظار العميل')) AS open
    FROM customers c ORDER BY c.id`);
}

export function settingsMap() {
  const out = {};
  for (const r of all('SELECT * FROM settings')) out[r.key] = r.value;
  return out;
}

export function userList() {
  return all('SELECT * FROM users ORDER BY id');
}

export function userByEmail(email) {
  return one('SELECT * FROM users WHERE lower(email) = lower(?)', email);
}

export function countAdmins() {
  return one("SELECT count(*) AS n FROM users WHERE role = 'admin'").n;
}

export function createUser(u) {
  return _run(`INSERT INTO users (name, email, password_hash, role, job_title, phone, photo, agent_id, customer_id)
    VALUES (?,?,?,?,?,?,?,?,?)`, u.name, u.email, u.password_hash, u.role, u.job_title || '',
  u.phone || '', u.photo || '/img/tm-1.jpg', null, null);
}

export function deleteUser(id) {
  _run('DELETE FROM users WHERE id = ?', id);
}

export function customerDependents(id) {
  return one('SELECT count(*) AS n FROM tickets WHERE customer_id = ?', id).n;
}
export function deleteCustomer(id) { run('DELETE FROM customers WHERE id = ?', id); }
export function deleteArticle(id) { run('DELETE FROM articles WHERE id = ?', id); }
export function deleteMacro(id) { run('DELETE FROM macros WHERE id = ?', id); }

export function createTicket(t) {
  const n = one('SELECT coalesce(max(id),0) AS m FROM tickets').m;
  const res = _run(`INSERT INTO tickets (ref, subject, customer_id, agent_id, channel, priority, status, category, created_at, first_response_min, resolved_at, satisfaction, photo)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  `HD-${2500 + n + 1}`, t.subject, Number(t.customer_id), t.agent_id ? Number(t.agent_id) : null,
  t.channel, t.priority, 'مفتوح', t.category, new Date().toISOString().slice(0, 19).replace('T', ' '),
  null, null, null, 'cat-login.jpg');
  return res.lastInsertRowid;
}

export function deleteTicket(id) {
  db.exec('BEGIN');
  try {
    _run('DELETE FROM csat WHERE ticket_id = ?', id);
    _run('DELETE FROM messages WHERE ticket_id = ?', id);
    _run('DELETE FROM tickets WHERE id = ?', id);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function createMessage(ticketId, side, author, body) {
  return _run('INSERT INTO messages (ticket_id, side, author, body, created_at) VALUES (?,?,?,?,?)',
    ticketId, side, author, body, new Date().toISOString().slice(0, 19).replace('T', ' '));
}

export function customerById(id) {
  return one('SELECT * FROM customers WHERE id = ?', id);
}

export function customerOpenTickets(id) {
  return one("SELECT count(*) AS n FROM tickets WHERE customer_id = ? AND status IN ('مفتوح','قيد الرد','بانتظار العميل')", id).n;
}

export function agentsAll() {
  return all('SELECT * FROM agents ORDER BY id');
}

export function prioritySplit() {
  return all(`SELECT priority, count(*) AS n,
      sum(CASE WHEN status IN ('مفتوح','قيد الرد') THEN 1 ELSE 0 END) AS open
    FROM tickets GROUP BY priority`);
}
