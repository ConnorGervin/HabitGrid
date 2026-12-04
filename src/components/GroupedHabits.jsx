import { useRef } from 'react';
import { groupHabits, groupsToShow } from '../../shared/groups.js';
import GroupSection from './GroupSection';
import GroupFilterBar from './GroupFilterBar';

// The habits split into groups, behind a filter bar. `filter` is 'all' or one group key;
// tapping a chip calls `onFilter`. `renderCards(habits)` draws one group's habits, so each
// view keeps its own layout (the month view puts two cards per row).
export default function GroupedHabits({ habits, renderCards, filter = 'all', onFilter }) {
  const listRef = useRef(null);
  const sections = groupHabits(habits);
  // A filter for a group that no longer has habits falls back to "all".
  const active = sections.some((s) => s.key === filter) ? filter : 'all';
  const shown = groupsToShow(sections, active);

  const choose = (key) => {
    if (key === active) return;
    onFilter?.(key);
    // Once the list has re-rendered, bring its top to the pinned bar.
    requestAnimationFrame(() => {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      listRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  };

  return (
    <div ref={listRef} className="space-y-3">
      <GroupFilterBar sections={sections} total={habits.length} filter={active} onChange={choose} />
      {shown.map((s) => (
        <GroupSection key={s.key} groupKey={s.key} label={s.label} count={s.habits.length}>
          {renderCards(s.habits)}
        </GroupSection>
      ))}
    </div>
  );
}
