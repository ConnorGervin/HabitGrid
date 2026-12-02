import { useEffect, useState, useSyncExternalStore } from 'react';
import { getDoc, subscribe, visibleHabits } from './lib/store';
import { startSync, subscribeStatus, getStatus, syncNow, getSettings } from './lib/sync';
import { refreshReminderDevice } from './lib/push';
import { mondayOf, addDays, todayISO, formatWeekRange, startOfMonth, formatMonth } from './lib/dates';
import WeekGrid from './components/WeekGrid';
import MonthView from './components/MonthView';
import YearView from './components/YearView';
import StatisticsView from './components/StatisticsView';
import NotesPanel from './components/NotesPanel';
import HabitEditor from './components/HabitEditor';
import SettingsDialog from './components/SettingsDialog';
import TabBar from './components/TabBar';

const TITLES = { week: 'Week', month: 'Month', year: 'Year', stats: 'Statistics' };

const STATUS_LABEL = {
  off: 'Local only',
  idle: '',
  syncing: 'Syncing…',
  synced: 'Synced',
  offline: 'Offline',
  error: 'Sync error',
};

export default function App() {
  const doc = useSyncExternalStore(subscribe, getDoc);
  const status = useSyncExternalStore(subscribeStatus, getStatus);
  const [tab, setTab] = useState('week');
  const [monday, setMonday] = useState(() => mondayOf(new Date()));
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [editing, setEditing] = useState(null); // null | { habit? } – habit undefined means "new"
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    startSync();
    refreshReminderDevice();
  }, []);

  const now = new Date();
  const thisWeek = monday.getTime() === mondayOf(now).getTime();
  const thisMonth = month.getTime() === startOfMonth(now).getTime();
  const hasSync = Boolean(getSettings().token);
  const habitsVisible = visibleHabits(doc).length;

  // Week and month arrows move by their own unit. Other tabs don't show arrows.
  const back = () => (tab === 'month' ? setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1)) : setMonday((m) => addDays(m, -7)));
  const forward = () => (tab === 'month' ? setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1)) : setMonday((m) => addDays(m, 7)));
  const jumpToToday = () => {
    setMonday(mondayOf(now));
    setMonth(startOfMonth(now));
  };
  const isCurrent = tab === 'month' ? thisMonth : thisWeek;

  const onTab = (id) => {
    if (id === 'settings') return setSettingsOpen(true);
    setTab(id);
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
      <header className="flex items-center justify-between gap-3 py-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-white">{TITLES[tab] ?? 'HabitGrid'}</h1>
          <button
            onClick={syncNow}
            disabled={!hasSync}
            title={status.message || STATUS_LABEL[status.state]}
            className="text-xs text-[#8e8e93] hover:underline disabled:no-underline"
          >
            {status.state === 'error' ? '⚠ ' : ''}
            {STATUS_LABEL[status.state] || 'HabitGrid'}
          </button>
        </div>
        <button
          onClick={() => setEditing({})}
          className="grid h-10 w-10 place-items-center rounded-full bg-[#1c1c1e] text-2xl leading-none text-white hover:bg-[#2c2c2e]"
          aria-label="New habit"
        >
          +
        </button>
      </header>

      {status.state === 'error' && <p className="mb-3 rounded-xl bg-red-950/50 p-3 text-sm text-red-300">{status.message}</p>}

      {(tab === 'week' || tab === 'month') && (
        <nav className="mb-4 flex items-center justify-between gap-2" aria-label={tab === 'week' ? 'Week' : 'Month'}>
          <button onClick={back} className="rounded-lg px-3 py-2 text-[#8e8e93] hover:bg-[#1c1c1e] hover:text-white" aria-label={tab === 'week' ? 'Previous week' : 'Previous month'}>‹</button>
          <div className="text-center">
            <div className="font-semibold tabular-nums">{tab === 'week' ? formatWeekRange(monday) : formatMonth(month)}</div>
            {!isCurrent && (
              <button onClick={jumpToToday} className="text-xs text-[#34c759] hover:underline">
                {tab === 'week' ? 'Back to this week' : 'Back to this month'}
              </button>
            )}
          </div>
          <button
            onClick={forward}
            disabled={isCurrent && tab === 'week'}
            className="rounded-lg px-3 py-2 text-[#8e8e93] hover:bg-[#1c1c1e] hover:text-white disabled:opacity-30"
            aria-label={tab === 'week' ? 'Next week' : 'Next month'}
          >
            ›
          </button>
        </nav>
      )}

      <main className="flex-1">
        {habitsVisible === 0 && tab !== 'stats' && (
          <p className="py-10 text-center text-[#8e8e93]">No habits yet. Tap + to add one.</p>
        )}

        {tab === 'week' && (
          <>
            <WeekGrid doc={doc} monday={monday} onEdit={(habit) => setEditing({ habit })} />
            <NotesPanel note={doc.notes} />
          </>
        )}
        {tab === 'month' && <MonthView doc={doc} month={month} />}
        {tab === 'year' && <YearView doc={doc} year={new Date().getFullYear()} />}
        {tab === 'stats' && <StatisticsView doc={doc} />}

        <p className="mt-6 text-center text-xs text-[#636366]">Today: {todayISO()}</p>
      </main>

      <TabBar active={tab} onChange={onTab} />

      {editing && <HabitEditor habit={editing.habit} onClose={() => setEditing(null)} />}
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
