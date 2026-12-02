// All dates are local calendar dates written as YYYY-MM-DD (no time zones in the data).
export const toISO = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const todayISO = () => toISO(new Date());

export const parseISO = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Weeks run Monday to Sunday.
export const mondayOf = (d) => {
  const diff = (d.getDay() + 6) % 7;
  return addDays(d, -diff);
};

export const weekDates = (monday) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

export const weekdayShort = (d) => d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);

// e.g. "Nov 23 – Nov 29, 2026". Built from explicit parts so every locale renders the same shape.
export const formatWeekRange = (monday) => {
  const sunday = addDays(monday, 6);
  const fmt = (d, withYear) => {
    const md = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return withYear ? `${md}, ${d.getFullYear()}` : md;
  };
  return `${fmt(monday, false)} – ${fmt(sunday, true)}`;
};

export const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);

export const formatMonth = (d) => d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

// Rows of seven (Monday to Sunday) covering the whole month. Days outside it are marked.
export function monthRows(first) {
  const start = mondayOf(first);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const end = addDays(mondayOf(last), 6);
  const days = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    days.push({ date: d, inMonth: d.getMonth() === first.getMonth() });
  }
  return Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
}

// Columns of seven (Monday to Sunday) covering a calendar year, for dot grids.
// Days outside the year are null so the grid stays aligned.
export function yearColumns(year) {
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const start = mondayOf(jan1);
  const end = addDays(mondayOf(dec31), 6);
  const cells = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    cells.push(d.getFullYear() === year ? d : null);
  }
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export const formatShortMonth = (d) => d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
