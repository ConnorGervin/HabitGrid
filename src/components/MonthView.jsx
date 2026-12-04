import { useState } from 'react';
import { visibleHabits } from '../lib/store';
import { tickCell } from '../lib/actions';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { monthRows, formatShortMonth, todayISO, toISO } from '../lib/dates';
import { streakText, optionLabel } from '../lib/format';
import GroupedHabits from './GroupedHabits';
import HabitCard from './HabitCard';
import Check from './Check';
import DayButton from './DayButton';
import OptionSheet from './OptionSheet';

// Two columns of compact cards: one calendar per habit. Each day's button has an
// invisible 40px hit area around its small visual square.
export default function MonthView({ doc, month, groupFilter, onGroupFilter }) {
  const cells = monthRows(month).flat();
  const today = todayISO();
  const habits = visibleHabits(doc);
  const [sheet, setSheet] = useState(null); // { habit, iso, selected }

  const selectedFor = (habit, iso) => doc.checks.find((c) => c.habit === habit.id && c.date === iso)?.selected ?? [];

  return (
    <>
      <GroupedHabits
        habits={habits}
        filter={groupFilter}
        onFilter={onGroupFilter}
        renderCards={(list) => (
          <div className="grid grid-cols-2 gap-3">
            {list.map((habit) => {
              const { current } = streaks(doc.checks, habit, today);
              const options = habit.options ?? [];
              return (
                <HabitCard key={habit.id} habit={habit} compact subtitle={`${streakText(current)} · ${formatShortMonth(month)}`}>
                  <div className="grid grid-cols-7 gap-[3px]">
                    {cells.map((c) => {
                      const iso = toISO(c.date);
                      const done = isDone(doc, habit.id, iso);
                      const future = iso > today;
                      const disabled = future || !c.inMonth;
                      const selected = selectedFor(habit, iso);
                      const label = optionLabel(selected, options);
                      return (
                        <DayButton
                          key={iso}
                          onTap={() => tickCell(habit, iso, selected)}
                          onLong={options.length ? () => setSheet({ habit, iso, selected }) : undefined}
                          disabled={disabled}
                          ariaPressed={done}
                          ariaLabel={`${habit.name}, ${c.date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}${label ? `, ${label}` : ''}`}
                          style={done ? { backgroundColor: habit.color, boxShadow: `0 0 8px ${habit.color}aa` } : undefined}
                          className={[
                            'relative grid aspect-square w-full place-items-center before:absolute before:-inset-[12px] before:content-[\'\']',
                            'rounded-full',
                            future && c.inMonth && !done ? 'border-[1.5px] border-dashed border-[rgba(255,34,34,0.55)]' : '',
                            done ? '' : c.inMonth && !future ? 'border border-dashed border-white/20' : c.inMonth ? '' : 'opacity-0',
                            disabled ? 'cursor-default' : 'active:scale-90',
                            iso === today && !done ? 'ring-1 ring-white/70' : '',
                          ].join(' ')}
                        >
                          {done && <Check size={10} />}
                          <span className="sr-only">{done ? 'done' : 'not done'}</span>
                        </DayButton>
                      );
                    })}
                  </div>
                </HabitCard>
              );
            })}
          </div>
        )}
      />
      {sheet && <OptionSheet habit={sheet.habit} iso={sheet.iso} selected={sheet.selected} onClose={() => setSheet(null)} />}
    </>
  );
}
