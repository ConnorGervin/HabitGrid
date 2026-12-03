import { syncNow, getSettings } from '../lib/sync';

// Shows whether this device is syncing. Tapping it syncs now (when a sync code is set).
export default function SyncStatusLine({ status }) {
  const hasCode = Boolean(getSettings().token);
  const time = status.at ? status.at.toTimeString().slice(0, 5) : '';

  let text = 'Local only';
  if (hasCode) {
    if (status.state === 'synced') text = `Synced · ${time}`;
    else if (status.state === 'syncing') text = 'Syncing…';
    else if (status.state === 'offline') text = 'Offline';
    else if (status.state === 'error') text = 'Sync error';
    else text = 'Not synced yet';
  }
  const isError = hasCode && status.state === 'error';
  const dot = isError ? 'bg-red-400' : hasCode && status.state === 'synced' ? 'bg-kitt-red kitt-glow-box' : 'bg-[#8e8e93]';

  return (
    <button
      onClick={() => hasCode && syncNow()}
      disabled={!hasCode}
      title={status.message || text}
      className={`mt-3 flex min-h-[44px] items-center gap-2 font-mono text-[12px] uppercase tracking-[0.18em] ${isError ? 'text-red-300' : 'text-kitt-muted'}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {text}
    </button>
  );
}
