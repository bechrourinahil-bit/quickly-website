import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Panel, TextInput, PrimaryButton, SecondaryButton } from '../../components/ToolUI';

interface CalEvent {
  id: string;
  date: string;
  time: string;
  title: string;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CalendarTool: React.FC = () => {
  const today = new Date();
  const todayKey = toKey(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [events, setEvents] = useLocalStorage<CalEvent[]>('quickly_calendar_events', [
    { id: 'ev-1', date: todayKey, time: '10:00', title: 'Revue des objectifs de la semaine' },
  ]);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: { key: string; day: number; inMonth: boolean }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth, -i);
      list.push({ key: toKey(d), day: d.getDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewYear, viewMonth, d);
      list.push({ key: toKey(dt), day: d, inMonth: true });
    }
    while (list.length % 7 !== 0) {
      const nextDay = list.length - startOffset - daysInMonth + 1;
      const dt = new Date(viewYear, viewMonth + 1, nextDay);
      list.push({ key: toKey(dt), day: dt.getDate(), inMonth: false });
    }
    return list;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setEvents((prev) =>
      [...prev, { id: `ev-${Date.now()}`, date: selectedDate, time, title: title.trim() }].sort(
        (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
      )
    );
    setTitle('');
  };

  const removeEvent = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const dayEvents = events.filter((ev) => ev.date === selectedDate);
  const selectedLabel = new Date(selectedDate + 'T00:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Panel className="lg:col-span-8 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white capitalize">
            {monthLabel}
          </h3>
          <div className="flex items-center gap-1.5">
            <SecondaryButton
              onClick={() => {
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setSelectedDate(todayKey);
              }}
              className="px-2.5 py-1.5 text-xs"
            >
              Aujourd’hui
            </SecondaryButton>
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Mois précédent"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Mois suivant"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map((w) => (
            <div key={w} className="text-center text-xs font-medium text-slate-400 dark:text-slate-500 py-1">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const count = events.filter((e) => e.date === cell.key).length;
            const isSelected = cell.key === selectedDate;
            const isToday = cell.key === todayKey;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedDate(cell.key)}
                className={`h-13 sm:h-16 rounded-lg border p-1 sm:p-1.5 flex flex-col items-start justify-between text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/40'
                    : 'border-slate-100 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                } ${!cell.inMonth ? 'opacity-40' : ''}`}
              >
                <span
                  className={`font-mono text-[11px] sm:text-xs tabular-nums ${
                    isToday
                      ? 'px-1.5 py-0.5 rounded bg-violet-600 text-white font-semibold'
                      : isSelected
                      ? 'text-violet-700 dark:text-violet-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {cell.day}
                </span>
                {count > 0 && (
                  <>
                    <span className="hidden sm:inline text-[10px] font-medium text-violet-600 dark:text-violet-400 tabular-nums">
                      {count} év.
                    </span>
                    <span className="sm:hidden text-[9px] font-mono font-semibold text-violet-600 dark:text-violet-400 leading-none">
                      •{count}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel className="lg:col-span-4 p-5 space-y-5">
        <div>
          <div className="text-xs text-slate-400 dark:text-slate-500">Date sélectionnée</div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white capitalize mt-0.5">
            {selectedLabel}
          </h3>
        </div>

        <form onSubmit={addEvent} className="space-y-2.5">
          <TextInput
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nouvel événement..."
          />
          <div className="flex gap-2">
            <TextInput type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-28" />
            <PrimaryButton type="submit" className="flex-1" disabled={!title.trim()}>
              <Plus className="w-4 h-4" />
              Ajouter
            </PrimaryButton>
          </div>
        </form>

        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          {dayEvents.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
              Aucun événement prévu ce jour.
            </p>
          ) : (
            dayEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start justify-between gap-2 py-2 border-b border-slate-100 dark:border-slate-800/60 last:border-b-0"
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs text-violet-600 dark:text-violet-400 tabular-nums">
                    {ev.time}
                  </div>
                  <div className="text-sm text-slate-900 dark:text-white break-words">{ev.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => removeEvent(ev.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer shrink-0"
                  aria-label="Supprimer l'événement"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
};
