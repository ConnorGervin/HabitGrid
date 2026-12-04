import { useState } from 'react';
import { visibleHabits } from '../lib/store';
import { tickCell } from '../lib/actions';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { weekDates, weekdayShort, toISO, todayISO, parseISO } from '../lib/dates';
import { streakText, optionLabel } from '../lib/format';
import GroupedHabits from './GroupedHabits';
import HabitCard from './HabitCard';
import Check from './Check';
import DayButton from './DayButton';
import OptionSheet from './OptionSheet';

// Each habit is a card with seven day tiles. The visible pill is 24px tall, but the
// button around it is 40px, so the whole tile is easy to hit.
export default function WeekGrid({ doc, monday, onEdit, groupFilter, onGroupFilter }) {
  const days = weekDates(monday);
  const today = todayISO();
  const habits = visibleHabits(doc);
  const [sheet, setSheet] = useState(null); // { habit, iso, selected }

  const selectedFor = (habit, iso) => doc.checks.find((c) => c.habit === habit.id && c.date === iso)?.selected ?? [];

  return (
    <div className="space-y-3">
      <GroupedHabits
        habits={habits}
        filter={groupFilter}
        onFilter={onGroupFilter}
        renderCards={(list) =>
          list.map((habit) => {
            const count = days.filter((d) => isDone(doc, habit.id, toISO(d))).length;
            const { current } = streaks(doc.checks, habit, today);
            const target = habit.timesPerWeek ?? 7;
            const options = habit.options ?? [];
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
                    const selected = selectedFor(habit, iso);
                    const picked = options.filter((o) => selected.includes(o.id));
                    const label = optionLabel(selected, options);
                    return (
                      <div key={iso} className="flex flex-col items-stretch">
                        <span className={`pb-1 text-center text-xs ${isToday ? 'font-semibold text-white' : 'text-kitt-muted'}`}>{weekdayShort(d)}</span>
                        <DayButton
                          onTap={() => tickCell(habit, iso, selected)}
                          onLong={options.length ? () => setSheet({ habit, iso, selected }) : undefined}
                          disabled={future}
                          ariaPressed={done}
                          ariaLabel={`${habit.name}, ${parseISO(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}${label ? `, ${label}` : ''}`}
                          className={`relative flex h-10 w-full items-center justify-center ${future ? 'cursor-not-allowed' : 'active:scale-95'}`}
                        >
                          <span
                            className={[
                              'flex items-center justify-center overflow-hidden',
                              future && !done ? 'h-6 w-6 rounded-full border-[1.5px] border-dashed border-[rgba(255,34,34,0.55)]' : 'h-6 w-full rounded-full',
                              !future && !done ? 'border border-dashed border-[rgba(255,34,34,0.45)]' : '',
                              isToday && !done ? 'ring-1 ring-white/70' : '',
                            ].join(' ')}
                            style={done ? { backgroundColor: habit.color, boxShadow: `0 0 12px ${habit.color}aa` } : undefined}
                          >
                            {picked.length > 0 ? (
                              <span className="flex items-center gap-px text-[11px] leading-none" aria-hidden="true">
                                {picked.slice(0, 3).map((o) => <span key={o.id}>{o.icon || '•'}</span>)}
                                {picked.length > 3 && <span className="text-[10px]">+{picked.length - 3}</span>}
                              </span>
                            ) : done ? <Check /> : future ? null : <span className="h-[2px] w-2.5 rounded bg-white/35" />}
                          </span>
                          <span className="sr-only">{done ? 'done' : 'not done'}</span>
                        </DayButton>
                      </div>
                    );
                  })}
                </div>
              </HabitCard>
            );
          })
        }
      />

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 pt-1 text-xs text-kitt-muted">
        <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-white/80" /> Done</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-[2px] w-2.5 bg-white/50" /> Missed</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border border-dashed border-[rgba(255,34,34,0.55)]" /> Upcoming</span>
        <span>🔥 Current streak in days</span>
      </p>

      {sheet && <OptionSheet habit={sheet.habit} iso={sheet.iso} selected={sheet.selected} onClose={() => setSheet(null)} />}
    </div>
  );
}
