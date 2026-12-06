// Turns the common OpenStreetMap opening_hours forms into one entry per day.
// Anything this simple parser does not understand gives null: the page then
// shows the raw value as published, never a guess.
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function expandDays(spec) {
  const out = new Set();
  for (const part of spec.split(',')) {
    const [a, b] = part.trim().split('-');
    const i = DAYS.indexOf(a);
    if (i < 0) return null;
    if (!b) { out.add(i); continue; }
    const j = DAYS.indexOf(b);
    if (j < 0) return null;
    for (let k = i; ; k = (k + 1) % 7) { out.add(k); if (k === j) break; }
  }
  return [...out];
}

export function parseOpeningHours(value) {
  if (!value) return null;
  const v = value.trim();
  if (v === '24/7') return Object.fromEntries(KEYS.map((k) => [k, '00:00-24:00']));
  const days = {};
  for (const rule of v.split(';').map((s) => s.trim()).filter(Boolean)) {
    const m = rule.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))*)\s+(off|closed|(?:\d{1,2}:\d{2}-\d{1,2}:\d{2}\+?)(?:\s*,\s*\d{1,2}:\d{2}-\d{1,2}:\d{2}\+?)*)$/);
    if (!m) return null;
    const list = expandDays(m[1].replace(/\s+/g, ''));
    if (!list) return null;
    const hours = /^(off|closed)$/.test(m[2]) ? 'closed' : m[2].replace(/\s+/g, '');
    for (const i of list) days[KEYS[i]] = hours;
  }
  // Days the rules do not mention are unknown, not closed.
  return Object.fromEntries(KEYS.map((k) => [k, days[k] ?? null]));
}
