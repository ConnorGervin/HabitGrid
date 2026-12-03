// Every change a user makes goes through here, so each one can offer an Undo.
// Undo is itself an ordinary edit (a newer updatedAt), so it syncs like any other change.
import { toggleCheck, setSelection, setArchived, deleteHabit, updateHabit, deleteTodo, restoreTodo } from './store';
import { cycleSelection } from '../../shared/options.js';
import { toast } from './toast';

// Ticking a day is quick to reverse by tapping again, so it doesn't show a toast.
// Habits with options cycle through them: none → first → second → … → none.
export function tickCell(habit, iso, selected = []) {
  if (habit.options?.length) {
    setSelection(habit.id, iso, cycleSelection(selected, habit.options.map((o) => o.id)));
    return;
  }
  toggleCheck(habit.id, iso);
}

// Set exactly which options were done on a day (from the option sheet).
export function chooseOptions(habit, iso, selected) {
  setSelection(habit.id, iso, selected);
}

export function archiveHabit(habit) {
  setArchived(habit.id, true);
  toast(`Archived ${habit.name}`, {
    actionLabel: 'Undo',
    action: () => setArchived(habit.id, false),
  });
}

export function removeHabit(habit) {
  deleteHabit(habit.id);
  toast(`Deleted ${habit.name}`, {
    actionLabel: 'Undo',
    action: () => updateHabit(habit.id, { deleted: false }),
  });
}

export function removeTodo(item) {
  deleteTodo(item.id);
  toast(`Deleted "${item.text}"`, {
    actionLabel: 'Undo',
    action: () => restoreTodo(item.id),
  });
}
