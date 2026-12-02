// Tiny toast store: short messages with an optional action (e.g. Undo), dismissed after a few seconds.
let toasts = [];
let nextId = 1;
const listeners = new Set();

const emit = () => listeners.forEach((fn) => fn(toasts));

export const getToasts = () => toasts;

export function subscribeToasts(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function dismissToast(id) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function toast(message, { actionLabel, action, duration = 5000 } = {}) {
  const id = nextId++;
  toasts = [...toasts, { id, message, actionLabel, action }];
  emit();
  setTimeout(() => dismissToast(id), duration);
  return id;
}
