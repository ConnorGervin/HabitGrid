// Multi-option habits: pure selection rules, shared by the app and tests.
// A habit's options are [{ id, label, icon }]. A day's check stores selected: [optionId, …].

export const MAX_OPTIONS = 8;

// Tap order: none → first → second → … → last → none.
// If several are selected, a tap moves on from the last one.
export function cycleSelection(selected, optionIds) {
  if (optionIds.length === 0) return [];
  if (selected.length === 0) return [optionIds[0]];
  const i = optionIds.indexOf(selected[selected.length - 1]);
  const next = i + 1;
  return next >= optionIds.length ? [] : [optionIds[next]];
}

// Add or remove one option (used by the sheet).
export function toggleOption(selected, id) {
  return selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
}

// Drop selections whose option no longer exists (after an option is removed).
export function pruneSelection(selected, optionIds) {
  return selected.filter((id) => optionIds.includes(id));
}
