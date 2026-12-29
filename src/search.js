// A list page's search has to find what the row prints, in the language the
// page prints it in. Stored values live in one language, so every field the
// table shows contributes both the stored text and the text this language
// displays. Matching happens on the rendered fields rather than on a couple of
// columns, so a name, a code, a status chip and a reference all search alike.
import { dv } from './i18n.js';

// Arabic is typed with and without the hamza forms and the tashkeel, and a
// user will not type a tatweel, so fold those before comparing.
export function norm(value) {
  return String(value ?? '')
    .replace(/[\u200e\u200f\u2066-\u2069\u0640]/g, '')
    .replace(/[\u064b-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function haystack(lang, values) {
  const parts = [];
  for (const value of values) {
    if (value === null || value === undefined || value === '') continue;
    parts.push(norm(value));
    // Both languages always: a reader types what they see, and the same row is
    // printed in Arabic on one page and English on another.
    for (const code of ['ar', 'en']) {
      const shown = dv(code, value);
      if (shown !== value) parts.push(norm(shown));
    }
  }
  return parts.join(' ');
}

export function matches(hay, term) {
  const tokens = norm(term).split(' ').filter(Boolean);
  return tokens.every((token) => hay.includes(token));
}

// pick(row) lists every value the row prints, in the order the table shows it.
export function search(rows, term, lang, pick) {
  if (!norm(term)) return rows;
  return rows.filter((row) => matches(haystack(lang, pick(row)), term));
}

// A capped table has to say how many rows it is holding back, otherwise the
// number in the card head claims the filter matched exactly what is on screen.
export function shown(rows, cap) {
  return { list: rows.slice(0, cap), total: rows.length };
}
