import { visibleHabits } from '../lib/store';
import { tickCell } from '../lib/actions';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { weekDates, weekdayShort, toISO, todayISO, parseISO } from '../lib/dates';
import { streakText } from '../lib/format';
import HabitCard from './HabitCard';
import Check from './Check';

// Each habit is a card with seven day tiles. The visible pill is 24px tall, but the
// button around it is 40px, so the whole tile is easy to hit.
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
            subtitle={`${streakText(current)} · ${count}/${target} this week`}
            onClick={() => onEdit(habit)}
          >
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const iso = toISO(d);
                const done = isDone(doc, habit.id, iso);
                const future = iso > today;
                const isToday = iso === today;
                return (
                  <div key={iso} className="flex flex-col items-stretch">
                    <span className={`pb-1 text-center text-xs ${isToday ? 'font-semibold text-white' : 'text-[#8e8e93]'}`}>{weekdayShort(d)}</span>
                    <button
                      onClick={() => tickCell(habit, iso)}
                      disabled={future}
                      aria-disabled={future || undefined}
                      aria-pressed={done}
                      aria-label={`${habit.name}, ${parseISO(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}`}
                      className={`relative flex h-10 w-full items-center justify-center ${future ? 'cursor-not-allowed' : 'active:scale-95'}`}
                    >
                      <span
                        className={[
                          'flex items-center justify-center',
                          future && !done ? 'h-6 w-6 rounded-full border-[1.5px] border-dashed border-white/40' : 'h-6 w-full rounded-full',
                          !future && !done ? 'border border-dashed border-white/25' : '',
                          isToday && !done ? 'ring-1 ring-white/70' : '',
                        ].join(' ')}
                        style={done ? { backgroundColor: habit.color } : undefined}
                      >
                        {done ? <Check /> : future ? null : <span className="h-[2px] w-2.5 rounded bg-white/35" />}
                      </span>
                      <span className="sr-only">{done ? 'done' : 'not done'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </HabitCard>
        );
      })}

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 pt-1 text-xs text-[#8e8e93]">
        <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-white/80" /> Done</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-[2px] w-2.5 bg-white/50" /> Missed</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border border-dashed border-white/40" /> Upcoming</span>
        <span>🔥 Current streak in days</span>
      </p>
    </div>
  );
}
