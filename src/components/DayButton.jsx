import { useLongPress } from '../lib/longPress';

// One day's tap target. A quick tap runs onTap; a press-and-hold runs onLong (if given).
export default function DayButton({ onTap, onLong, disabled, ariaLabel, ariaPressed, className, style, children }) {
  const press = useLongPress(() => onLong?.());
  return (
    <button
      onClick={() => {
        if (press.wasLong()) return;
        onTap();
      }}
      {...(onLong ? press.bind : {})}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      aria-pressed={ariaPressed}
      aria-label={ariaLabel}
      className={className}
      style={style}
    >
      {children}
    </button>
  );
}
