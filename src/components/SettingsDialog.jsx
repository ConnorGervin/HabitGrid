import { useEffect, useRef, useState } from 'react';
import Dialog from './Dialog';
import ConfirmSheet from './ConfirmSheet';
import { exportText, importJson, clearLocal } from '../lib/store';
import { getSettings, saveSettings, syncNow } from '../lib/sync';
import { pushSupported, enableReminders, disableReminders, getSubscription } from '../lib/push';

const BUTTON = 'min-h-[44px] rounded-xl border border-white/15 px-4 text-sm font-medium text-white hover:bg-white/5 disabled:opacity-50';
const NOTE = 'text-[#d9d0dd]';

export default function SettingsDialog({ onClose, onManageHabits }) {
  const [token, setToken] = useState(getSettings().token);
  const [message, setMessage] = useState('');
  const [reminders, setReminders] = useState(null); // null = checking
  const [confirmingWipe, setConfirmingWipe] = useState(false);
  const fileRef = useRef(null);
  const hasVapid = Boolean(import.meta.env.VITE_VAPID_PUBLIC_KEY);

  useEffect(() => {
    if (!pushSupported()) return;
    getSubscription().then((s) => setReminders(Boolean(s))).catch(() => setReminders(false));
  }, []);

  const saveToken = () => {
    saveSettings({ token: token.trim() });
    setMessage('Saved. Syncing…');
    syncNow();
  };

  const toggleReminders = async () => {
    setMessage('');
    try {
      if (reminders) {
        await disableReminders();
        setReminders(false);
        setMessage('Reminders turned off on this device.');
      } else {
        await enableReminders();
        setReminders(true);
        setMessage('Reminders on. You will get a notification at each habit’s time.');
      }
    } catch (err) {
      setMessage(err.message);
    }
  };

  const sendTest = async () => {
    setMessage('');
    try {
      const res = await fetch('/api/push/test', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getSettings().token}` },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not send the test. Please try again.');
      setMessage(
        body.sent > 0
          ? `Test sent to ${body.sent} of ${body.devices} device(s). It should appear within a few seconds.`
          : 'No devices have reminders turned on yet.',
      );
    } catch (err) {
      setMessage(err.message);
    }
  };

  const download = () => {
    const blob = new Blob([exportText()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habitgrid-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      importJson(await file.text());
      setMessage('Imported. Existing habits were merged, not replaced.');
    } catch (err) {
      setMessage(err.message || 'Could not read that file.');
    }
    e.target.value = '';
  };

  // Server first: if it fails, nothing is removed locally, so the user can retry.
  const wipeEverything = async () => {
    setConfirmingWipe(false);
    setMessage('');
    try {
      const { token: syncToken } = getSettings();
      if (syncToken) {
        const res = await fetch('/api/reset', { method: 'POST', headers: { Authorization: `Bearer ${syncToken}` } });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Could not clear the server copy. Nothing was deleted on this device.');
        }
      }
      clearLocal();
      window.location.reload();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <>
    <Dialog title="Settings" onClose={onClose}>
      <div className="space-y-7 text-sm">
        <p className="rounded-xl bg-kitt-surface p-3 text-[#d9d0dd]">
          Your habits are stored on this device. Syncing is optional. HabitGrid itself needs no account.
        </p>

        <section className="space-y-2">
          <h3 className="font-semibold text-white">Sync with your other devices</h3>
          <p className={NOTE}>
            Enter the sync code from the person who set up your server. Use the same code on every device. Leave empty to keep data on this device only.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Sync code"
              aria-label="Sync code"
              autoComplete="off"
              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-kitt-line bg-kitt-surface px-3 outline-none focus:border-kitt-red"
            />
            <button onClick={saveToken} className="min-h-[44px] rounded-xl bg-kitt-btn px-4 font-semibold text-black">Save</button>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold text-white">Reminders</h3>
          {!pushSupported() ? (
            <p className={NOTE}>Notifications are not supported in this browser. On Android, use Chrome.</p>
          ) : !hasVapid ? (
            <p className={NOTE}>Reminders are not configured on this deployment yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button onClick={toggleReminders} disabled={reminders === null} className={BUTTON}>
                {reminders ? 'Turn off reminders on this device' : 'Turn on reminders on this device'}
              </button>
              {getSettings().token && (
                <button onClick={sendTest} className={BUTTON}>Send test notification</button>
              )}
            </div>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold text-white">Habits</h3>
          <p className={NOTE}>Reorder your habits, or restore archived ones.</p>
          <button onClick={onManageHabits} className={BUTTON}>Manage habits</button>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold text-white">Your data</h3>
          <p className={NOTE}>
            Everything is one plain JSON file. Download it as a backup, or import one from another device or an older backup.
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={download} className={BUTTON}>Download JSON</button>
            <button onClick={() => fileRef.current?.click()} className={BUTTON}>Import JSON</button>
            <input ref={fileRef} type="file" accept="application/json,.json" onChange={importFile} className="hidden" />
          </div>
          <div className="rounded-xl border border-red-500/30 p-3">
            <p className="text-[#d9d0dd]">
              Delete all data removes your habits and to-dos on this device and on the server. It cannot be undone.
            </p>
            <button onClick={() => setConfirmingWipe(true)} className="mt-3 min-h-[44px] rounded-xl bg-red-500/20 px-4 font-medium text-red-300">
              Delete all data
            </button>
          </div>
        </section>

        {message && <p role="status" className="rounded-xl bg-kitt-surface p-3 text-[#d9d0dd]">{message}</p>}
      </div>

    </Dialog>
      {confirmingWipe && (
        <ConfirmSheet
          title="Delete all data?"
          message="This removes your data on this device and on the server. It cannot be undone."
          confirmLabel="Delete all data"
          typeToConfirm="DELETE"
          onConfirm={wipeEverything}
          onCancel={() => setConfirmingWipe(false)}
        />
      )}
    </>
  );
}
