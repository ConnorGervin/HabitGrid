import { toggleCheck, visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { monthRows, formatShortMonth, todayISO, toISO } from '../lib/dates';
import HabitCard from './HabitCard';

// Two columns of compact cards: one tickable calendar per habit for the displayed month.
export default function MonthView({ doc, month }) {
  const rows = monthRows(month);
  const today = todayISO();
  const habits = visibleHabits(doc);
  const cells = rows.flat();

  return (
    <div className="grid grid-cols-2 gap-3">
      {habits.map((habit) => {
        const { current } = streaks(doc.checks, habit, today);
        return (
          <HabitCard key={habit.id} habit={habit} compact subtitle={`🔥 ${current} · ${formatShortMonth(month)}`}>
            <div className="grid grid-cols-7 gap-[3px]">
              {cells.map((c) => {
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
                    style={done ? { backgroundColor: habit.color } : c.inMonth ? { backgroundColor: `${habit.color}22` } : undefined}
                    className={[
                      'aspect-square w-full rounded-[4px] transition-transform',
                      c.inMonth ? '' : 'opacity-0',
                      disabled ? 'cursor-default' : 'active:scale-90',
                      iso === today ? 'ring-1 ring-white/60' : '',
                    ].join(' ')}
                  >
                    <span className="sr-only">{done ? 'done' : 'not done'}</span>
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
