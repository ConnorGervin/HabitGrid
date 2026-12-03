import { useEffect } from 'react';

// A KITT panel: cut corners, red border and glow, a red title bar, and Esc to close.
export default function Dialog({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div className="kitt-glow-wrap w-full sm:max-w-md">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onMouseDown={(e) => e.stopPropagation()}
          className="kitt-card max-h-[92dvh] overflow-y-auto p-5 text-white"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="kitt-eyebrow mb-1 text-[10px]">// Panel</p>
              <h2 className="font-display text-[18px] font-bold tracking-[0.08em] text-white">{title}</h2>
            </div>
            <button onClick={onClose} className="kitt-btn-outline min-h-[44px] min-w-[44px] px-0 text-lg" aria-label="Close">
              ✕
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
