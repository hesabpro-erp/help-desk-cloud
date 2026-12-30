import { MONTHS, MONTHS_LONG, WEEKDAYS, WEEKDAYS_SHORT } from './i18n.js';

// Numbers use Latin digits in both languages (Egyptian convention), with
// grouping and currency wording chosen per language.
const nfCache = new Map();
function nf(lang, min = 0, max = 0) {
  const key = `${lang}:${min}:${max}`;
  if (!nfCache.has(key)) {
    nfCache.set(key, new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
      minimumFractionDigits: min,
      maximumFractionDigits: max,
    }));
  }
  return nfCache.get(key);
}

export function num(lang, value) {
  return nf(lang, 0, 0).format(Number(value || 0));
}

export function num1(lang, value) {
  const n = Number(value || 0);
  return Number.isInteger(n) ? nf(lang, 0, 0).format(n) : nf(lang, 0, 1).format(n);
}

export function money(lang, value) {
  const n = Math.round(Number(value || 0));
  return lang === 'ar' ? `${nf(lang, 0, 0).format(n)}\u00A0ج.م` : `EGP\u00A0${nf(lang, 0, 0).format(n)}`;
}

export function money2(lang, value) {
  const n = Number(value || 0);
  return lang === 'ar' ? `${nf(lang, 2, 2).format(n)}\u00A0ج.م` : `EGP\u00A0${nf(lang, 2, 2).format(n)}`;
}

export function pct(lang, value) {
  return `${nf(lang, 0, 0).format(Number(value || 0))}%`;
}

function parts(input) {
  const raw = String(input || '');
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  const d = iso ? new Date(`${raw}T09:00:00`) : new Date(input);
  return { d, iso };
}

export function isoDate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// 2026-12-29 -> "29 Dec 2026" / "29 ديسمبر 2026"
export function date(lang, input) {
  const { d } = parts(input);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS[lang][d.getMonth()]} ${d.getFullYear()}`;
}

export function dateLong(lang, input) {
  const { d } = parts(input);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS_LONG[lang][d.getMonth()]} ${d.getFullYear()}`;
}

// "29 Dec" / "29 ديسمبر"
export function dayMonth(lang, input) {
  const { d } = parts(input);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS[lang][d.getMonth()]}`;
}

export function monthLabel(lang, yyyymm) {
  const [y, m] = String(yyyymm).split('-').map(Number);
  return `${MONTHS[lang][m - 1]} ${y}`;
}

export function weekday(lang, input) {
  const { d } = parts(input);
  if (Number.isNaN(d.getTime())) return '';
  return WEEKDAYS[lang][d.getDay()];
}

export function weekdayShort(lang, input) {
  const { d } = parts(input);
  if (Number.isNaN(d.getTime())) return '';
  return WEEKDAYS_SHORT[lang][d.getDay()];
}

export function todayIso(offset = 0) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return isoDate(d);
}

export function daysAgo(n) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export { MONTHS, WEEKDAYS };

// Arabic agrees with the number in four ways, not two: one, the dual, the 3-to-10
// plural and the 11-and-up singular. The dual already means two, so it stands on
// its own without a number in front of it.
export function arCount(n, one, two, few, many) {
  const v = Math.abs(Number(n) || 0);
  if (v === 2) return two;
  return `${v} ${v >= 3 && v <= 10 ? few : v === 1 ? one : many}`;
}
