// Plain-language text shared by the views.

// Streak as shown on habit cards. Zero reads as an invitation, not a bare number.
export const streakText = (n) => (n > 0 ? `🔥 ${n}` : 'Start today');

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// "1 of 365 days (0.3%)". Shows one decimal below 1%, so a small non-zero rate never reads as 0%.
export const rateText = (done, possible) => {
  if (!possible) return '0%';
  const pct = (done / possible) * 100;
  const shown = pct > 0 && pct < 1 ? pct.toFixed(1) : String(Math.round(pct));
  return `${shown}%`;
};
