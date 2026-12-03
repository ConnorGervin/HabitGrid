import { useSyncExternalStore } from 'react';
import { getToasts, subscribeToasts, dismissToast } from '../lib/toast';

// Shows toasts above the tab bar. Announced politely to screen readers.
export default function Toaster() {
  const items = useSyncExternalStore(subscribeToasts, getToasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className="pointer-events-auto flex max-w-md items-center gap-4 rounded-[2px] bg-kitt-raised py-3 pl-4 pr-3 text-sm text-white shadow-lg">
          <span>{t.message}</span>
          {t.action && (
            <button
              onClick={() => {
                t.action();
                dismissToast(t.id);
              }}
              className="min-h-[40px] rounded-[2px] px-3 font-semibold text-kitt-red"
            >
              {t.actionLabel}
            </button>
          )}
          <button onClick={() => dismissToast(t.id)} className="grid min-h-[40px] min-w-[40px] place-items-center text-kitt-muted" aria-label="Dismiss">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
