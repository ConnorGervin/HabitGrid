import { toggleCheck, visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { weekDates, weekdayShort, toISO, todayISO, parseISO } from '../lib/dates';
import HabitCard from './HabitCard';

// Habits as cards, with seven tick tiles for the week. Tap a card's header to edit it.
export default function WeekGrid({ doc, monday, onEdit }) {
  const days = weekDates(monday);
  const today = todayISO();
  const habits = visibleHabits(doc);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-1.5 px-1 text-center text-xs text-[#8e8e93]">
        {days.map((d) => (
          <div key={toISO(d)} className={toISO(d) === today ? 'font-semibold text-[#34c759]' : ''}>
            <div>{weekdayShort(d)}</div>
            <div className="tabular-nums">{d.getDate()}</div>
          </div>
        ))}
      </div>

      {habits.map((habit) => {
        const count = days.filter((d) => isDone(doc, habit.id, toISO(d))).length;
        const target = habit.timesPerWeek ?? 7;
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            streak={streaks(doc.checks, habit, today)}
            subtitle={`${count}/${target} this week`}
            onClick={() => onEdit(habit)}
          >
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const iso = toISO(d);
                const done = isDone(doc, habit.id, iso);
                const future = iso > today;
                return (
                  <button
                    key={iso}
                    onClick={() => toggleCheck(habit.id, iso)}
                    disabled={future}
                    aria-pressed={done}
                    aria-label={`${habit.name}, ${parseISO(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}`}
                    style={done ? { backgroundColor: habit.color } : undefined}
                    className={[
                      'h-10 w-full rounded-[10px] transition-colors',
                      done ? '' : 'bg-[#1c1c1e] hover:bg-[#2c2c2e]',
                      iso === today ? 'ring-1 ring-[#34c759]/70' : '',
                      future ? 'cursor-not-allowed opacity-40' : 'active:scale-95',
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
