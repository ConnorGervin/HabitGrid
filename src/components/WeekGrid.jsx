import { toggleCheck, visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { weekDates, weekdayShort, toISO, todayISO, parseISO } from '../lib/dates';
import HabitCard from './HabitCard';

// Each habit is a card with seven pill tiles for the week. Tap the header to edit.
export default function WeekGrid({ doc, monday, onEdit }) {
  const days = weekDates(monday);
  const today = todayISO();
  const habits = visibleHabits(doc);

  return (
    <div className="space-y-3">
      {habits.map((habit) => {
        const count = days.filter((d) => isDone(doc, habit.id, toISO(d))).length;
        const { current } = streaks(doc.checks, habit, today);
        const target = habit.timesPerWeek ?? 7;
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            subtitle={`🔥 ${current} · ${count}/${target} this week`}
            onClick={() => onEdit(habit)}
          >
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const iso = toISO(d);
                const done = isDone(doc, habit.id, iso);
                const future = iso > today;
                return (
                  <div key={iso} className="flex flex-col items-stretch gap-1.5">
                    <span className={`text-center text-[10px] ${iso === today ? 'text-[#8cc63f]' : 'text-[#6e6e73]'}`}>{weekdayShort(d)}</span>
                    <button
                      onClick={() => toggleCheck(habit.id, iso)}
                      disabled={future}
                      aria-pressed={done}
                      aria-label={`${habit.name}, ${parseISO(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}`}
                      style={done ? { backgroundColor: habit.color } : { backgroundColor: `${habit.color}2b` }}
                      className={`h-3.5 w-full rounded-full transition-transform ${future ? 'cursor-not-allowed opacity-30' : 'active:scale-95'}`}
                    >
                      <span className="sr-only">{done ? 'done' : 'not done'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </HabitCard>
        );
      })}
    </div>
  );
}
