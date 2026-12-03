// Habit groups: fixed order and labels. A habit's `group` is one of these keys, or empty.
// Habits without a group (or with an unknown one) are shown under "Other", last.
export const GROUPS = [
  { key: 'morning', label: 'Morning' },
  { key: 'food', label: 'Food' },
  { key: 'fitness', label: 'Fitness' },
  { key: 'bedtime', label: 'Bedtime' },
];

export const GROUP_KEYS = GROUPS.map((g) => g.key);

// Split habits into sections in GROUPS order. Empty sections are skipped.
// Within a section, habits keep their position order.
export function groupHabits(habits) {
  const sections = GROUPS.map((g) => ({ key: g.key, label: g.label, habits: [] }));
  const other = { key: 'other', label: 'Other', habits: [] };
  for (const h of habits) {
    const section = sections.find((s) => s.key === h.group) ?? other;
    section.habits.push(h);
  }
  return [...sections, other]
    .map((s) => ({ ...s, habits: [...s.habits].sort((a, b) => a.position - b.position) }))
    .filter((s) => s.habits.length > 0);
}
