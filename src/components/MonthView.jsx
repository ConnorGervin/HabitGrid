import { visibleHabits } from '../lib/store';
import { tickCell } from '../lib/actions';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { monthRows, formatShortMonth, todayISO, toISO } from '../lib/dates';
import { streakText } from '../lib/format';
import HabitCard from './HabitCard';
import Check from './Check';

// Two columns of compact cards: one calendar per habit. Each day's button has an
// invisible 40px hit area around its small visual square.
export default function MonthView({ doc, month }) {
  const cells = monthRows(month).flat();
  const today = todayISO();
  const habits = visibleHabits(doc);

  return (
    <div className="grid grid-cols-2 gap-3">
      {habits.map((habit) => {
        const { current } = streaks(doc.checks, habit, today);
        return (
          <HabitCard key={habit.id} habit={habit} compact subtitle={`${streakText(current)} · ${formatShortMonth(month)}`}>
            <div className="grid grid-cols-7 gap-[3px]">
              {cells.map((c) => {
                const iso = toISO(c.date);
                const done = isDone(doc, habit.id, iso);
                const future = iso > today;
                const disabled = future || !c.inMonth;
                return (
                  <button
                    key={iso}
                    onClick={() => tickCell(habit, iso)}
                    disabled={disabled}
                    aria-disabled={future || undefined}
                    aria-pressed={done}
                    aria-label={`${habit.name}, ${c.date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}`}
                    style={done ? { backgroundColor: habit.color } : undefined}
                    className={[
                      'relative grid aspect-square w-full place-items-center before:absolute before:-inset-[12px] before:content-[\'\']',
                      future && c.inMonth && !done ? 'rounded-full border-[1.5px] border-dashed border-white/40' : 'rounded-[5px]',
                      done ? '' : c.inMonth && !future ? 'border border-dashed border-white/20' : c.inMonth ? '' : 'opacity-0',
                      disabled ? 'cursor-default' : 'active:scale-90',
                      iso === today && !done ? 'ring-1 ring-white/70' : '',
                    ].join(' ')}
                  >
                    {done && <Check size={10} />}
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
