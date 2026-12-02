import { visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { yearColumns, todayISO, toISO } from '../lib/dates';
import HabitCard from './HabitCard';
import DotGrid from './DotGrid';

// One dot grid per habit for the current year. Read-only: tick in Week or Month.
export default function YearView({ doc, year }) {
  const today = todayISO();
  const columns = yearColumns(year);
  const habits = visibleHabits(doc);

  return (
    <div className="space-y-3">
      {habits.map((habit) => {
        const doneDays = columns.flat().filter((d) => d && isDone(doc, habit.id, toISO(d))).length;
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            streak={streaks(doc.checks, habit, today)}
            subtitle={`${doneDays} days in ${year}`}
          >
            <DotGrid
              columns={columns}
              cellColor={(iso) => {
                if (iso > today) return null;
                return isDone(doc, habit.id, iso) ? habit.color : `${habit.color}22`;
              }}
            />
          </HabitCard>
        );
      })}
    </div>
  );
}
