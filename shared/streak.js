// Streaks and statistics, computed from the stored ticks (nothing extra is saved).
// All dates are local calendar dates written as YYYY-MM-DD. Arithmetic is done in UTC so
// daylight-saving changes can't shift a day.

const DAY = 864e5;
const ms = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const addDays = (s, n) => iso(ms(s) + n * DAY);
const mondayOf = (s) => {
  const dow = new Date(ms(s)).getUTCDay(); // 0 = Sunday
  return addDays(s, -((dow + 6) % 7));
};
const monthKey = (s) => s.slice(0, 7);
const daysInMonth = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

// Dates on which this habit was ticked.
function tickedDates(checks, habitId) {
  return new Set(checks.filter((c) => c.habit === habitId && c.done).map((c) => c.date));
}

// Longest run of consecutive items. `keys` is sorted ascending; `step` is the gap between items.
function longestRun(keys, nextOf) {
  let best = 0;
  let run = 0;
  let prev = null;
  for (const k of keys) {
    run = prev !== null && nextOf(prev) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

// Count back from `start` while `met(key)` holds, stepping with `prevOf`.
function countBack(start, met, prevOf) {
  let n = 0;
  for (let k = start; met(k); k = prevOf(k)) n++;
  return n;
}

// DAILY: count back from today. If today isn't ticked yet, the streak runs from yesterday.
function dailyStreaks(ticked, today) {
  const met = (d) => ticked.has(d);
  const start = ticked.has(today) ? today : addDays(today, -1);
  const current = countBack(start, met, (d) => addDays(d, -1));
  const keys = [...ticked].sort();
  const best = Math.max(current, longestRun(keys, (d) => addDays(d, 1)));
  return { current, best };
}

// WEEKLY: a week counts when it has at least `target` ticks. Same grace rule, one week back.
function weeklyStreaks(ticked, today, target) {
  const perWeek = new Map();
  for (const d of ticked) {
    const w = mondayOf(d);
    perWeek.set(w, (perWeek.get(w) ?? 0) + 1);
  }
  const met = (w) => (perWeek.get(w) ?? 0) >= target;
  const thisWeek = mondayOf(today);
  const start = met(thisWeek) ? thisWeek : addDays(thisWeek, -7);
  const current = countBack(start, met, (w) => addDays(w, -7));
  const keys = [...perWeek.keys()].filter(met).sort();
  const best = Math.max(current, longestRun(keys, (w) => addDays(w, 7)));
  return { current, best };
}

// MONTHLY: a month counts when it has at least timesPerWeek × (whole weeks in the month) ticks.
function monthlyStreaks(ticked, today, timesPerWeek) {
  const perMonth = new Map();
  for (const d of ticked) {
    const k = monthKey(d);
    perMonth.set(k, (perMonth.get(k) ?? 0) + 1);
  }
  const targetFor = (k) => timesPerWeek * Math.floor(daysInMonth(k) / 7);
  const met = (k) => (perMonth.get(k) ?? 0) >= targetFor(k);
  const prevMonth = (k) => {
    const [y, m] = k.split('-').map(Number);
    return monthKey(iso(Date.UTC(y, m - 2, 1)));
  };
  const nextMonth = (k) => {
    const [y, m] = k.split('-').map(Number);
    return monthKey(iso(Date.UTC(y, m, 1)));
  };
  const thisMonth = monthKey(today);
  const start = met(thisMonth) ? thisMonth : prevMonth(thisMonth);
  const current = countBack(start, met, prevMonth);
  const keys = [...perMonth.keys()].filter(met).sort();
  const best = Math.max(current, longestRun(keys, nextMonth));
  return { current, best };
}

// Streak for one habit. `habit` supplies streakMode and timesPerWeek.
export function streaks(checks, habit, today) {
  const ticked = tickedDates(checks, habit.id);
  if (ticked.size === 0) return { current: 0, best: 0 };
  if (habit.streakMode === 'weekly') return weeklyStreaks(ticked, today, habit.timesPerWeek ?? 7);
  if (habit.streakMode === 'monthly') return monthlyStreaks(ticked, today, habit.timesPerWeek ?? 7);
  return dailyStreaks(ticked, today);
}

// Totals across the given habits for one calendar year, for the Statistics screen.
// Completion rate = ticks in the year ÷ (habits × days so far in that year).
export function yearStats(checks, habits, year, today) {
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  const todayInYear = today < yearStart ? null : today > yearEnd ? yearEnd : today;
  const ids = new Set(habits.map((h) => h.id));
  // Only ticks on or before today count, so a future-dated tick can't inflate the figures.
  const done = checks.filter(
    (c) => c.done && ids.has(c.habit) && c.date.startsWith(`${year}-`) && todayInYear && c.date <= todayInYear,
  );
  const daysSoFar = todayInYear ? Math.round((ms(todayInYear) - ms(yearStart)) / DAY) + 1 : 0;
  const possible = habits.length * daysSoFar;
  const completionRate = possible ? Math.round((done.length / possible) * 100) : 0;

  const monthly = Array.from({ length: 12 }, () => 0);
  for (const c of done) monthly[Number(c.date.slice(5, 7)) - 1]++;

  const best = habits.reduce((acc, h) => Math.max(acc, streaks(checks, h, today).best), 0);
  const current = habits.reduce((acc, h) => Math.max(acc, streaks(checks, h, today).current), 0);
  return { completedDays: done.length, possibleDays: possible, completionRate, monthly, bestStreak: best, currentStreak: current };
}
