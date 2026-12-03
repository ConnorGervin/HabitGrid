// Press-and-hold helper for day tiles. Returns pointer handlers for the element and a
// wasLong() check, so a long-press doesn't also count as a tap.
import { useRef } from 'react';

export function useLongPress(onLong, ms = 500) {
  const timer = useRef(null);
  const fired = useRef(false);

  const start = () => {
    fired.current = false;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fired.current = true;
      onLong();
    }, ms);
  };
  const cancel = () => clearTimeout(timer.current);

  return {
    bind: {
      onPointerDown: start,
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
      onContextMenu: (e) => e.preventDefault(),
    },
    wasLong: () => {
      const was = fired.current;
      fired.current = false;
      return was;
    },
  };
}
