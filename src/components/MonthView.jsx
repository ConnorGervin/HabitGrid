import { toggleCheck, visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { monthRows, formatMonth, todayISO, toISO } from '../lib/dates';
import HabitCard from './HabitCard';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// One small calendar per habit for the displayed month. Days outside the month are muted.
export default function MonthView({ doc, month }) {
  const rows = monthRows(month);
  const today = todayISO();
  const habits = visibleHabits(doc);

  return (
    <div className="space-y-3">
      {habits.map((habit) => {
        const inMonth = rows.flat().filter((c) => c.inMonth);
        const count = inMonth.filter((c) => isDone(doc, habit.id, toISO(c.date))).length;
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            streak={streaks(doc.checks, habit, today)}
            subtitle={`${count} done in ${formatMonth(month)}`}
          >
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-[#8e8e93]">
              {WEEKDAYS.map((w, i) => <div key={i}>{w}</div>)}
              {rows.flat().map((c) => {
                const iso = toISO(c.date);
                const done = isDone(doc, habit.id, iso);
                const future = iso > today;
                const disabled = future || !c.inMonth;
                return (
                  <button
                    key={iso}
                    onClick={() => toggleCheck(habit.id, iso)}
                    disabled={disabled}
                    aria-pressed={done}
                    aria-label={`${habit.name}, ${c.date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}`}
                    style={done ? { backgroundColor: habit.color } : undefined}
                    className={[
                      'aspect-square w-full rounded-[7px] text-[11px] transition-colors',
                      done ? 'text-white' : c.inMonth ? 'bg-[#1c1c1e] text-[#8e8e93] hover:bg-[#2c2c2e]' : 'text-[#3a3a3c]',
                      iso === today ? 'ring-1 ring-[#34c759]/70' : '',
                      disabled ? 'cursor-default' : 'active:scale-95',
                    ].join(' ')}
                  >
                    {c.date.getDate()}
                  </button>
                );
              })}
            </div>
          </HabitCard>
        );
      })}
    </div>
  );
}
