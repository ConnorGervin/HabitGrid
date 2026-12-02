import { test } from 'node:test';
import assert from 'node:assert/strict';
import { streaks, yearStats } from './streak.js';

const habit = (extra = {}) => ({ id: 'h', streakMode: 'daily', timesPerWeek: 7, ...extra });
const ticks = (...dates) => dates.map((date) => ({ habit: 'h', date, done: true, updatedAt: '2026-01-01T00:00:00Z' }));
const days = (from, n) => Array.from({ length: n }, (_, i) => {
  const d = new Date(Date.UTC(...from.split('-').map((v, i) => (i === 1 ? Number(v) - 1 : Number(v)))) + i * 864e5);
  return d.toISOString().slice(0, 10);
});

test('daily: no ticks gives zero', () => {
  assert.deepEqual(streaks([], habit(), '2026-12-02'), { current: 0, best: 0 });
});

test('daily: ticked through today counts back from today', () => {
  const c = ticks(...days('2026-11-29', 4)); // 29, 30, 1, 2
  assert.deepEqual(streaks(c, habit(), '2026-12-02'), { current: 4, best: 4 });
});

test('daily: today not ticked yet keeps the run up to yesterday', () => {
  const c = ticks(...days('2026-11-29', 3)); // 29, 30, 1; today (2nd) not ticked, yesterday (1st) ticked
  assert.equal(streaks(c, habit(), '2026-12-02').current, 3);
  const c2 = ticks(...days('2026-11-30', 3)); // 30, 1, 2 — ends today
  assert.equal(streaks(c2, habit(), '2026-12-02').current, 3);
  const c3 = ticks(...days('2026-11-29', 3)); // 29, 30, 1 — yesterday (1st) ticked, today not
  assert.equal(streaks(c3, habit(), '2026-12-01').current, 3);
});

test('daily: a gap resets current but best keeps the longest run', () => {
  const c = ticks(...days('2026-11-01', 5), ...days('2026-11-10', 2), ...days('2026-12-01', 2));
  const r = streaks(c, habit(), '2026-12-02');
  assert.equal(r.current, 2);
  assert.equal(r.best, 5);
});

test('daily: runs across a month and year boundary', () => {
  const c = ticks(...days('2026-12-30', 4)); // 30 Dec .. 2 Jan
  assert.deepEqual(streaks(c, habit(), '2027-01-02'), { current: 4, best: 4 });
});

test('weekly: a week counts when it meets timesPerWeek', () => {
  // Mon 23 Nov – Sun 29 Nov 2026: 3 ticks; Mon 30 Nov – Sun 6 Dec: 3 ticks (this week, not yet met)
  const c = ticks('2026-11-23', '2026-11-25', '2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02');
  const w = habit({ streakMode: 'weekly', timesPerWeek: 3 });
  assert.deepEqual(streaks(c, w, '2026-12-02'), { current: 2, best: 2 });
});

test('weekly: a week below target breaks the streak', () => {
  const c = ticks('2026-11-16', '2026-11-17', '2026-11-18', '2026-11-23', '2026-11-24'); // second week only 2 of 3
  const w = habit({ streakMode: 'weekly', timesPerWeek: 3 });
  assert.equal(streaks(c, w, '2026-11-29').current, 1);
});

test('monthly: a month counts when it meets timesPerWeek × whole weeks', () => {
  // November 2026 has 30 days = 4 whole weeks; target at 2 per week = 8 ticks.
  const novDays = days('2026-11-01', 8);
  const c = ticks(...novDays);
  const m = habit({ streakMode: 'monthly', timesPerWeek: 2 });
  assert.equal(streaks(c, m, '2026-12-02').current, 1);
});

test('monthly: months with too few ticks do not count', () => {
  const c = ticks(...days('2026-11-01', 3));
  const m = habit({ streakMode: 'monthly', timesPerWeek: 2 });
  assert.equal(streaks(c, m, '2026-12-02').current, 0);
});

test('yearStats totals and rate for the year so far', () => {
  const habits = [habit({ id: 'a' }), habit({ id: 'b' })];
  const checks = [
    { habit: 'a', date: '2026-01-01', done: true, updatedAt: 'x' },
    { habit: 'b', date: '2026-01-02', done: true, updatedAt: 'x' },
    { habit: 'b', date: '2026-02-01', done: true, updatedAt: 'x' }, // future-dated: ignored
  ];
  const s = yearStats(checks, habits, 2026, '2026-01-02');
  assert.equal(s.completedDays, 2);
  assert.equal(s.monthly[0], 2);
  assert.equal(s.monthly[1], 0);
  assert.equal(s.completionRate, 50); // 2 ticks ÷ (2 habits × 2 days so far)
});
