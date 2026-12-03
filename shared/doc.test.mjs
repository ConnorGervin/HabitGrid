import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyDoc, mergeDocs, normalizeDoc, serializeDoc } from './doc.js';

const H = (id, extra = {}) => ({
  id, name: id, color: '#000000', position: 0,
  reminder: { enabled: false, time: '08:00' },
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', deleted: false, ...extra,
});
const C = (habit, date, done, updatedAt) => ({ habit, date, done, updatedAt });

test('merge keeps habits from both sides', () => {
  const a = { ...emptyDoc(), habits: [H('a')] };
  const b = { ...emptyDoc(), habits: [H('b')] };
  assert.deepEqual(mergeDocs(a, b).habits.map((h) => h.id).sort(), ['a', 'b']);
});

test('newer habit edit wins', () => {
  const a = { ...emptyDoc(), habits: [H('a', { name: 'old', updatedAt: '2026-02-01T00:00:00Z' })] };
  const b = { ...emptyDoc(), habits: [H('a', { name: 'new', updatedAt: '2026-03-01T00:00:00Z' })] };
  assert.equal(mergeDocs(a, b).habits[0].name, 'new');
  assert.equal(mergeDocs(b, a).habits[0].name, 'new');
});

test('tombstone deletion syncs and is not resurrected by an older copy', () => {
  const alive = { ...emptyDoc(), habits: [H('a')] };
  const dead = { ...emptyDoc(), habits: [H('a', { deleted: true, updatedAt: '2026-05-01T00:00:00Z' })] };
  assert.equal(mergeDocs(alive, dead).habits[0].deleted, true);
  assert.equal(mergeDocs(dead, alive).habits[0].deleted, true);
});

test('offline checks on two devices merge per (habit, date)', () => {
  const phone = { ...emptyDoc(), checks: [C('a', '2026-11-24', true, '2026-11-24T10:00:00Z')] };
  const desk = { ...emptyDoc(), checks: [C('a', '2026-11-25', true, '2026-11-25T10:00:00Z')] };
  const m = mergeDocs(phone, desk);
  assert.equal(m.checks.length, 2);
});

test('later un-check beats earlier check for the same day', () => {
  const phone = { ...emptyDoc(), checks: [C('a', '2026-11-24', true, '2026-11-24T10:00:00Z')] };
  const desk = { ...emptyDoc(), checks: [C('a', '2026-11-24', false, '2026-11-24T12:00:00Z')] };
  assert.equal(mergeDocs(phone, desk).checks[0].done, false);
});

test('merge is idempotent and order-independent', () => {
  const a = { ...emptyDoc(), habits: [H('a'), H('b', { position: 1 })], checks: [C('a', '2026-11-20', true, '2026-11-20T01:00:00Z')] };
  const b = { ...emptyDoc(), habits: [H('c', { position: 2 })], checks: [C('a', '2026-11-21', true, '2026-11-21T01:00:00Z')] };
  const ab = mergeDocs(a, b);
  assert.deepEqual(mergeDocs(ab, a), ab);
  assert.deepEqual(mergeDocs(b, a), ab);
});

test('normalize drops malformed records and bad times', () => {
  const d = normalizeDoc({
    habits: [null, { id: '' }, { id: 'x', reminder: { time: '25:99' } }],
    checks: [{ habit: 'x', date: 'nope', done: true }, { habit: 'x', date: '2026-01-02', done: true }],
  });
  assert.equal(d.habits.length, 1);
  assert.equal(d.habits[0].reminder.time, '08:00');
  assert.equal(d.checks.length, 1);
});

test('serialize is pretty, human-readable JSON with trailing newline', () => {
  const text = serializeDoc({ ...emptyDoc(), habits: [H('a')] });
  assert.ok(text.endsWith('\n'));
  assert.ok(text.includes('\n  "habits"'));
  assert.equal(JSON.parse(text).format, 'habitgrid');
});

test('habit fields default when missing', () => {
  const d = normalizeDoc({ habits: [{ id: 'x', name: 'Read' }] });
  assert.equal(d.habits[0].streakMode, 'daily');
  assert.equal(d.habits[0].timesPerWeek, 7);
  assert.equal(d.habits[0].archived, false);
});

test('habit fields are kept and clamped', () => {
  const d = normalizeDoc({ habits: [{ id: 'x', name: 'Gym', streakMode: 'weekly', timesPerWeek: 99, archived: true }] });
  assert.equal(d.habits[0].streakMode, 'weekly');
  assert.equal(d.habits[0].timesPerWeek, 7);
  assert.equal(d.habits[0].archived, true);
});

test('unknown streak mode falls back to daily', () => {
  const d = normalizeDoc({ habits: [{ id: 'x', name: 'Gym', streakMode: 'yearly' }] });
  assert.equal(d.habits[0].streakMode, 'daily');
});

test('habit options default to none and are validated', () => {
  const d = normalizeDoc({ habits: [{ id: 'x', name: 'Sport' }] });
  assert.deepEqual(d.habits[0].options, []);
  const e = normalizeDoc({ habits: [{ id: 'x', name: 'Sport', options: [
    { id: 'bb', label: 'Basketball', icon: '🏀' },
    { id: 'bb', label: 'Duplicate' },
    { id: 'empty', label: '   ' },
    { label: 'No id' },
  ] }] });
  assert.deepEqual(e.habits[0].options, [{ id: 'bb', label: 'Basketball', icon: '🏀' }]);
});

test('options are capped at eight and labels at twenty characters', () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ id: `o${i}`, label: 'x'.repeat(30) }));
  const d = normalizeDoc({ habits: [{ id: 'x', name: 'Sport', options: many }] });
  assert.equal(d.habits[0].options.length, 8);
  assert.equal(d.habits[0].options[0].label.length, 20);
});

test('a check keeps its selected options and drops junk', () => {
  const d = normalizeDoc({ checks: [{ habit: 'x', date: '2026-11-25', done: true, selected: ['bb', 'bb', 7, ''] }] });
  assert.deepEqual(d.checks[0].selected, ['bb']);
});

test('checks without selected default to an empty list', () => {
  const d = normalizeDoc({ checks: [{ habit: 'x', date: '2026-11-25', done: true }] });
  assert.deepEqual(d.checks[0].selected, []);
});

const T = (id, text, extra = {}) => ({ id, text, done: false, createdAt: '2026-11-25T10:00:00Z', updatedAt: '2026-11-25T10:00:00Z', deleted: false, ...extra });

test('a file with no to-dos loads with an empty list', () => {
  assert.deepEqual(normalizeDoc({ habits: [] }).todos, []);
});

test('old notes become one to-do per non-empty line, with fixed ids', () => {
  const old = { habits: [], checks: [], notes: { text: 'buy milk\n\nring mum\n', updatedAt: '2026-11-25T10:00:00Z' } };
  const a = normalizeDoc(old).todos;
  const b = normalizeDoc(JSON.parse(JSON.stringify(old))).todos;
  assert.deepEqual(a.map((t) => t.text), ['buy milk', 'ring mum']);
  assert.deepEqual(a.map((t) => t.id), ['legacy-0', 'legacy-2']);
  assert.deepEqual(mergeDocs(a.length ? normalizeDoc(old) : emptyDoc(), normalizeDoc(old)).todos.length, 2);
  assert.deepEqual(a, b);
});

test('a to-do edited later on one device wins over an older copy', () => {
  const phone = { ...emptyDoc(), todos: [T('1', 'old', { updatedAt: '2026-11-25T10:00:00Z' })] };
  const laptop = { ...emptyDoc(), todos: [T('1', 'new', { updatedAt: '2026-11-25T11:00:00Z' })] };
  assert.equal(mergeDocs(phone, laptop).todos[0].text, 'new');
  assert.equal(mergeDocs(laptop, phone).todos[0].text, 'new');
});

test('a delete tombstone beats an older copy of the same to-do', () => {
  const alive = { ...emptyDoc(), todos: [T('1', 'x')] };
  const dead = { ...emptyDoc(), todos: [T('1', 'x', { deleted: true, updatedAt: '2026-11-25T12:00:00Z' })] };
  assert.equal(mergeDocs(alive, dead).todos[0].deleted, true);
  assert.equal(mergeDocs(dead, alive).todos[0].deleted, true);
});

test('to-dos added on two devices offline are both kept', () => {
  const phone = { ...emptyDoc(), todos: [T('a', 'from phone')] };
  const laptop = { ...emptyDoc(), todos: [T('b', 'from laptop')] };
  const texts = mergeDocs(phone, laptop).todos.map((t) => t.text).sort();
  assert.deepEqual(texts, ['from laptop', 'from phone']);
});

test('to-do text is trimmed to 200 characters and the list to 500 items', () => {
  const long = normalizeDoc({ todos: [T('x', 'y'.repeat(300))] }).todos[0].text;
  assert.equal(long.length, 200);
  const many = Array.from({ length: 600 }, (_, i) => T(`t${i}`, 'item'));
  assert.equal(normalizeDoc({ todos: many }).todos.length, 500);
});

test('malformed to-dos are ignored', () => {
  const d = normalizeDoc({ todos: [null, { id: '', text: 'no id' }, { id: 'a', text: '   ' }, { id: 'b', text: 'ok' }, { id: 'b', text: 'duplicate' }] });
  assert.deepEqual(d.todos.map((t) => t.text), ['ok']);
});

test('open to-dos are listed before done ones', () => {
  const d = mergeDocs({ ...emptyDoc(), todos: [T('1', 'first', { done: true }), T('2', 'second')] }, emptyDoc());
  assert.deepEqual(d.todos.map((t) => t.text), ['second', 'first']);
});

test('export keeps to-dos and no longer writes notes', () => {
  const text = serializeDoc({ ...emptyDoc(), todos: [T('1', 'keep me')] });
  const parsed = JSON.parse(text);
  assert.equal(parsed.todos[0].text, 'keep me');
  assert.equal('notes' in parsed, false);
});

test('habit group is kept when valid and cleared when unknown', () => {
  const ok = normalizeDoc({ habits: [{ id: 'x', name: 'Water', group: 'food' }] });
  assert.equal(ok.habits[0].group, 'food');
  const bad = normalizeDoc({ habits: [{ id: 'y', name: 'Water', group: 'yearly' }] });
  assert.equal(bad.habits[0].group, '');
  const none = normalizeDoc({ habits: [{ id: 'z', name: 'Water' }] });
  assert.equal(none.habits[0].group, '');
});

test('a server copy with a group wins over an older local copy with none', () => {
  const local = { ...emptyDoc(), habits: [H('g', { group: '', updatedAt: '2026-11-25T10:00:00Z' })] };
  const server = { ...emptyDoc(), habits: [H('g', { group: 'food', updatedAt: '2026-11-26T10:00:00Z' })] };
  assert.equal(mergeDocs(local, server).habits[0].group, 'food');
  assert.equal(mergeDocs(server, local).habits[0].group, 'food');
});
