import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
const DB_DIR = path.join(ROOT, 'data');
export const DB_PATH = process.env.HD_DB || path.join(DB_DIR, 'helpdesk.db');

fs.mkdirSync(DB_DIR, { recursive: true });
export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('admin','agent','client')),
  job_title TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', photo TEXT NOT NULL DEFAULT '',
  agent_id INTEGER, customer_id INTEGER
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
  role TEXT NOT NULL, team TEXT NOT NULL, photo TEXT NOT NULL, hired_at TEXT NOT NULL,
  capacity INTEGER NOT NULL, status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
  company TEXT NOT NULL, city TEXT NOT NULL, tier TEXT NOT NULL, photo TEXT NOT NULL, since TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, subject TEXT NOT NULL,
  customer_id INTEGER NOT NULL REFERENCES customers(id), agent_id INTEGER REFERENCES agents(id),
  channel TEXT NOT NULL, priority TEXT NOT NULL, status TEXT NOT NULL, category TEXT NOT NULL,
  created_at TEXT NOT NULL, first_response_min INTEGER, resolved_at TEXT, satisfaction INTEGER,
  photo TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL REFERENCES tickets(id),
  side TEXT NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sla (
  id INTEGER PRIMARY KEY, priority TEXT NOT NULL UNIQUE, first_response_min INTEGER NOT NULL,
  resolution_hours INTEGER NOT NULL, breaches INTEGER NOT NULL, compliance REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, title TEXT NOT NULL, category TEXT NOT NULL,
  views INTEGER NOT NULL, helpful INTEGER NOT NULL, updated_at TEXT NOT NULL,
  photo TEXT NOT NULL, status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS macros (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, body TEXT NOT NULL,
  uses INTEGER NOT NULL, owner TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS automations (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, trigger_text TEXT NOT NULL, action_text TEXT NOT NULL,
  runs INTEGER NOT NULL, status TEXT NOT NULL, last_run TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS csat (
  id INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL REFERENCES tickets(id),
  score INTEGER NOT NULL, comment TEXT NOT NULL, day TEXT NOT NULL
);
`;

export function one(sql, ...params) { return db.prepare(sql).get(...params); }
export function all(sql, ...params) { return db.prepare(sql).all(...params); }
export function run(sql, ...params) { return db.prepare(sql).run(...params); }

export function isSeeded() {
  try {
    const row = one("SELECT name FROM sqlite_master WHERE type='table' AND name='tickets'");
    if (!row) return false;
    return one('SELECT count(*) AS n FROM tickets').n > 0;
  } catch { return false; }
}
export function createSchema() { db.exec(SCHEMA); }
export function getSetting(key, fallback = '') {
  const row = one('SELECT value FROM settings WHERE key = ?', key);
  return row ? row.value : fallback;
}
export function setSetting(key, value) {
  run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, String(value));
}
