// The local, offline-first copy of the habit document.
// Every change is written to localStorage immediately; sync.js pushes it when online.
import { emptyDoc, mergeDocs, normalizeDoc, serializeDoc, TODO_MAX_TEXT, TODO_MAX_ITEMS } from '../../shared/doc.js';
import { pruneSelection } from '../../shared/options.js';

const KEY = 'habitgrid.doc.v1';
const listeners = new Set();

const newId = () =>
  globalThis.crypto?.randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

const nowIso = () => new Date().toISOString();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalizeDoc(JSON.parse(raw)) : emptyDoc();
  } catch {
    return emptyDoc();
  }
}

let doc = load();

export const getDoc = () => doc;

// `info.remote` is true when the change came from the server (so sync won't echo it back).
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function commit(next, info = {}) {
  doc = normalizeDoc(next);
  try {
    localStorage.setItem(KEY, JSON.stringify(doc));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
  listeners.forEach((fn) => fn(info));
}

export const activeHabits = (d = doc) =>
  d.habits.filter((h) => !h.deleted).sort((a, b) => a.position - b.position);

export function addHabit({ name, color, reminder, streakMode = 'daily', timesPerWeek = 7, options = [], group = '' }) {
  const position = activeHabits().reduce((max, h) => Math.max(max, h.position + 1), 0);
  const t = nowIso();
  const habit = {
    id: newId(),
    name: name.trim(),
    color,
    position,
    reminder: { enabled: Boolean(reminder?.enabled), time: reminder?.time || '08:00' },
    streakMode,
    timesPerWeek,
    options,
    group,
    archived: false,
    createdAt: t,
    updatedAt: t,
    deleted: false,
  };
  commit({ ...doc, habits: [...doc.habits, habit] });
  return habit;
}

export function updateHabit(id, patch) {
  const t = nowIso();
  const optionIds = Array.isArray(patch.options) ? patch.options.map((o) => o.id) : null;
  commit({
    ...doc,
    habits: doc.habits.map((h) => (h.id === id ? { ...h, ...patch, updatedAt: t } : h)),
    // Removing an option clears it from the days that used it; `done` follows the remaining choices.
    checks: optionIds
      ? doc.checks.map((c) => {
          if (c.habit !== id || !c.selected?.some((s) => !optionIds.includes(s))) return c;
          const kept = pruneSelection(c.selected, optionIds);
          return { ...c, selected: kept, done: kept.length > 0, updatedAt: t };
        })
      : doc.checks,
  });
}

// Deletes are tombstones so the deletion also reaches other devices.
export function deleteHabit(id) {
  updateHabit(id, { deleted: true });
}

// Archived habits are hidden from the grids but kept, and can be restored.
export function setArchived(id, archived) {
  updateHabit(id, { archived });
}

// Swap a habit with its neighbour in the visible order ('up' or 'down').
export function moveHabit(id, direction) {
  const list = activeHabits().filter((h) => !h.archived);
  const i = list.findIndex((h) => h.id === id);
  const j = direction === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  // Renumber the visible habits 0..n-1 in the new order, so ties in position can't stall a move.
  const order = [...list];
  [order[i], order[j]] = [order[j], order[i]];
  const newPosition = new Map(order.map((h, k) => [h.id, k]));
  const t = nowIso();
  commit({
    ...doc,
    habits: doc.habits.map((h) =>
      newPosition.has(h.id) && newPosition.get(h.id) !== h.position
        ? { ...h, position: newPosition.get(h.id), updatedAt: t }
        : h,
    ),
  });
}

export function toggleCheck(habitId, date) {
  const current = doc.checks.find((c) => c.habit === habitId && c.date === date);
  const done = !current?.done;
  const rest = doc.checks.filter((c) => !(c.habit === habitId && c.date === date));
  commit({
    ...doc,
    checks: [...rest, { habit: habitId, date, done, updatedAt: nowIso() }],
  });
}

// Record which options were done on one day. Any option selected means the day is done.
export function setSelection(habitId, date, selected) {
  const rest = doc.checks.filter((c) => !(c.habit === habitId && c.date === date));
  commit({
    ...doc,
    checks: [...rest, { habit: habitId, date, done: selected.length > 0, selected, updatedAt: nowIso() }],
  });
}

// To-do list. Items are edited as whole records, so the newest edit of an item wins.
export function addTodo(text) {
  const clean = text.trim().slice(0, TODO_MAX_TEXT);
  if (!clean || doc.todos.length >= TODO_MAX_ITEMS) return null;
  const t = nowIso();
  const item = { id: newId(), text: clean, done: false, createdAt: t, updatedAt: t, deleted: false };
  commit({ ...doc, todos: [...doc.todos, item] });
  return item;
}

function patchTodo(id, patch) {
  const t = nowIso();
  commit({ ...doc, todos: doc.todos.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: t } : x)) });
}

export const toggleTodo = (id) => {
  const item = doc.todos.find((x) => x.id === id);
  if (item) patchTodo(id, { done: !item.done });
};

export const editTodo = (id, text) => {
  const clean = text.trim().slice(0, TODO_MAX_TEXT);
  if (clean) patchTodo(id, { text: clean });
};

// Deletes are tombstones, so they sync. Restoring is the same record with deleted cleared.
export const deleteTodo = (id) => patchTodo(id, { deleted: true });
export const restoreTodo = (id) => patchTodo(id, { deleted: false });

// The to-do items to show: not deleted, open first.
export const visibleTodos = (d = doc) => d.todos.filter((t) => !t.deleted);

export function mergeRemote(remote) {
  commit(mergeDocs(doc, remote), { remote: true });
}

export function importJson(text) {
  const parsed = JSON.parse(text);
  if (parsed?.format !== 'habitgrid' || !Array.isArray(parsed.habits)) {
    throw new Error('This file is not a HabitGrid export.');
  }
  commit(mergeDocs(doc, parsed));
}

export const exportText = () => serializeDoc(doc);

// Habits shown on the grids: not deleted and not archived.
export const visibleHabits = (d = doc) => activeHabits(d).filter((h) => !h.archived);

// Wipe the local copy only. Used after the server copy has been cleared.
export function clearLocal() {
  doc = emptyDoc();
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the in-memory copy is already empty.
  }
  listeners.forEach((fn) => fn({ remote: true }));
}
