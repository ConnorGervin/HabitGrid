// The whole habit database is ONE human-readable JSON document.
// This module is shared by the browser app and the Vercel API routes.
//
//  {
//    "format": "habitgrid",
//    "version": 1,
//    "habits": [
//      { "id": "…", "name": "Read", "color": "#16a34a", "position": 0,
//        "reminder": { "enabled": true, "time": "08:00" },
//        "createdAt": "…", "updatedAt": "…", "deleted": false }
//    ],
//    "checks": [
//      { "habit": "…", "date": "2026-11-24", "done": true, "updatedAt": "…" }
//    ],
//    "notes": { "text": "Free-form plain text", "updatedAt": "…" }
//  }
//
// Merging is last-writer-wins per record: habits by id, checks by (habit, date),
// and the single note as a whole. Deletions are tombstones (deleted: true), so they also sync.
// Files without "notes" still load; the note simply starts empty.

export const FORMAT = 'habitgrid';
export const VERSION = 1;

export const DEFAULT_COLOR = '#16a34a';
export const NOTE_MAX_LENGTH = 20000;
export const STREAK_MODES = ['daily', 'weekly', 'monthly'];
export const MAX_OPTIONS = 8;

// A habit's options: [{ id, label, icon }]. Invalid entries are dropped; duplicates removed.
export function normalizeOptions(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const o of list) {
    if (out.length >= MAX_OPTIONS) break;
    if (!o || !isStr(o.id) || !o.id || o.id.length > 40 || seen.has(o.id)) continue;
    const label = isStr(o.label) ? o.label.trim().slice(0, 20) : '';
    if (!label) continue;
    seen.add(o.id);
    out.push({ id: o.id, label, icon: isStr(o.icon) ? o.icon.trim().slice(0, 16) : '' });
  }
  return out;
}

// The option ids chosen on one day.
function normalizeSelected(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((id) => isStr(id) && id.length > 0 && id.length <= 40))].slice(0, MAX_OPTIONS);
}

const EPOCH = new Date(0).toISOString();

export function emptyDoc() {
  return { format: FORMAT, version: VERSION, habits: [], checks: [], notes: { text: '', updatedAt: EPOCH } };
}

const isStr = (v) => typeof v === 'string';
const ts = (s) => {
  const n = Date.parse(s);
  return Number.isNaN(n) ? 0 : n;
};

// Keep only well-formed records; tolerate hand-edited or older files.
export function normalizeDoc(input) {
  const out = emptyDoc();
  if (!input || typeof input !== 'object') return out;
  if (input.notes && typeof input.notes === 'object') {
    out.notes = {
      text: isStr(input.notes.text) ? input.notes.text.slice(0, NOTE_MAX_LENGTH) : '',
      updatedAt: isStr(input.notes.updatedAt) ? input.notes.updatedAt : EPOCH,
    };
  }
  for (const h of Array.isArray(input.habits) ? input.habits : []) {
    if (!h || !isStr(h.id) || !h.id) continue;
    out.habits.push({
      id: h.id,
      name: isStr(h.name) ? h.name.trim().slice(0, 120) : '',
      color: isStr(h.color) ? h.color : DEFAULT_COLOR,
      position: Number.isFinite(h.position) ? h.position : 0,
      reminder: {
        enabled: Boolean(h.reminder?.enabled),
        time: /^([01]\d|2[0-3]):[0-5]\d$/.test(h.reminder?.time) ? h.reminder.time : '08:00',
      },
      streakMode: STREAK_MODES.includes(h.streakMode) ? h.streakMode : 'daily',
      timesPerWeek: Number.isInteger(h.timesPerWeek) ? Math.min(7, Math.max(1, h.timesPerWeek)) : 7,
      options: normalizeOptions(h.options),
      archived: Boolean(h.archived),
      createdAt: isStr(h.createdAt) ? h.createdAt : new Date(0).toISOString(),
      updatedAt: isStr(h.updatedAt) ? h.updatedAt : new Date(0).toISOString(),
      deleted: Boolean(h.deleted),
    });
  }
  for (const c of Array.isArray(input.checks) ? input.checks : []) {
    if (!c || !isStr(c.habit) || !/^\d{4}-\d{2}-\d{2}$/.test(c.date ?? '')) continue;
    out.checks.push({
      habit: c.habit,
      date: c.date,
      done: Boolean(c.done),
      selected: normalizeSelected(c.selected),
      updatedAt: isStr(c.updatedAt) ? c.updatedAt : new Date(0).toISOString(),
    });
  }
  return out;
}

// Newer updatedAt wins; ties keep `a` so merge is deterministic.
const newer = (a, b) => (ts(b.updatedAt) > ts(a.updatedAt) ? b : a);

export function mergeDocs(a, b) {
  const A = normalizeDoc(a);
  const B = normalizeDoc(b);

  const habits = new Map();
  for (const h of [...A.habits, ...B.habits]) {
    const prev = habits.get(h.id);
    habits.set(h.id, prev ? newer(prev, h) : h);
  }

  const checks = new Map();
  for (const c of [...A.checks, ...B.checks]) {
    const key = `${c.habit}|${c.date}`;
    const prev = checks.get(key);
    checks.set(key, prev ? newer(prev, c) : c);
  }

  const sortedHabits = [...habits.values()].sort(
    (x, y) => x.position - y.position || x.createdAt.localeCompare(y.createdAt) || x.id.localeCompare(y.id),
  );
  const sortedChecks = [...checks.values()].sort(
    (x, y) => x.date.localeCompare(y.date) || x.habit.localeCompare(y.habit),
  );
  const notes = newer(A.notes, B.notes);
  return { format: FORMAT, version: VERSION, habits: sortedHabits, checks: sortedChecks, notes };
}

// Stable JSON text for storage in git / download. Two-space indent, trailing newline.
export function serializeDoc(doc) {
  return JSON.stringify(normalizeDoc(doc), null, 2) + '\n';
}

export function isDone(doc, habitId, date) {
  const c = doc.checks.find((x) => x.habit === habitId && x.date === date);
  return Boolean(c?.done);
}
