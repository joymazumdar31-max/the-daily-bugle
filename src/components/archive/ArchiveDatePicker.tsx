'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ARCHIVE_MIN_DATE,
  getArchiveYears,
  getDaysInMonth,
  getTodayISO,
  MONTH_NAMES,
  shiftDateISO
} from '@/lib/date';

interface ArchiveDatePickerProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
  onSelectRange: (startDate: string, endDate: string, label: string) => void;
  activePreset?: string | null;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function ArchiveDatePicker({
  selectedDate,
  onSelectDate,
  onSelectRange,
  activePreset
}: ArchiveDatePickerProps) {
  const todayISO = getTodayISO();
  const years = getArchiveYears();

  const [year, month, day] = selectedDate.split('-').map(Number);
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

  const prevDay = shiftDateISO(selectedDate, -1);
  const nextDay = shiftDateISO(selectedDate, 1);
  const canGoPrev = prevDay >= ARCHIVE_MIN_DATE;
  const canGoNext = nextDay <= todayISO;

  function handleYearChange(newYear: number) {
    const maxDay = getDaysInMonth(newYear, month);
    const safeDay = Math.min(day, maxDay);
    let candidate = `${newYear}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    if (candidate > todayISO) candidate = todayISO;
    if (candidate < ARCHIVE_MIN_DATE) candidate = ARCHIVE_MIN_DATE;
    onSelectDate(candidate);
  }

  function handleMonthChange(newMonth: number) {
    const maxDay = getDaysInMonth(year, newMonth);
    const safeDay = Math.min(day, maxDay);
    let candidate = `${year}-${String(newMonth).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    if (candidate > todayISO) candidate = todayISO;
    if (candidate < ARCHIVE_MIN_DATE) candidate = ARCHIVE_MIN_DATE;
    onSelectDate(candidate);
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  const yesterdayISO = shiftDateISO(todayISO, -1);
  const last7Start = shiftDateISO(todayISO, -6);
  const last30Start = shiftDateISO(todayISO, -29);

  return (
    <div className="border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-[#112031]">
      {/* Quick Access Presets */}
      <div className="mb-5">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
          Quick Access
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            {
              id: 'today',
              label: 'Today',
              action: () => onSelectDate(todayISO),
              active: !activePreset && selectedDate === todayISO
            },
            {
              id: 'yesterday',
              label: 'Yesterday',
              action: () => onSelectDate(yesterdayISO),
              active: !activePreset && selectedDate === yesterdayISO
            },
            {
              id: 'last-7',
              label: 'Last 7 Days',
              action: () => onSelectRange(last7Start, todayISO, 'Last 7 Days'),
              active: activePreset === 'Last 7 Days'
            },
            {
              id: 'last-30',
              label: 'Last 30 Days',
              action: () => onSelectRange(last30Start, todayISO, 'Last 30 Days'),
              active: activePreset === 'Last 30 Days'
            }
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={btn.action}
              className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors duration-editorial ${
                btn.active
                  ? 'border-bugle-navy bg-bugle-navy text-white dark:border-blue-500 dark:bg-blue-600'
                  : 'border-bugle-border bg-bugle-bg text-bugle-ink hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Year & Month Direct Selectors */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="archive-year-select"
            className="mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-bugle-muted dark:text-slate-400"
          >
            Year
          </label>
          <select
            id="archive-year-select"
            value={year}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="w-full rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1.5 text-sm font-medium text-bugle-navy focus:border-bugle-blue focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="archive-month-select"
            className="mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-bugle-muted dark:text-slate-400"
          >
            Month
          </label>
          <select
            id="archive-month-select"
            value={month}
            onChange={(e) => handleMonthChange(Number(e.target.value))}
            className="w-full rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1.5 text-sm font-medium text-bugle-navy focus:border-bugle-blue focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {MONTH_NAMES.map((mName, idx) => {
              const monthNum = idx + 1;
              const isFutureMonth =
                year === Number(todayISO.slice(0, 4)) && monthNum > Number(todayISO.slice(5, 7));
              return (
                <option key={mName} value={monthNum} disabled={isFutureMonth}>
                  {mName}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="mb-4">
        <div className="mb-1.5 grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-wider text-bugle-muted dark:text-slate-400">
          {WEEKDAYS.map((wd) => (
            <span key={wd} className="py-1">
              {wd}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cellDay, idx) => {
            if (cellDay === null) {
              return <span key={`empty-${idx}`} className="h-8" />;
            }
            const iso = `${year}-${String(month).padStart(2, '0')}-${String(cellDay).padStart(2, '0')}`;
            const disabled = iso > todayISO || iso < ARCHIVE_MIN_DATE;
            const isSelected = !activePreset && iso === selectedDate;
            const isToday = iso === todayISO;

            return (
              <button
                key={iso}
                type="button"
                disabled={disabled}
                onClick={() => onSelectDate(iso)}
                aria-label={`Select ${MONTH_NAMES[month - 1]} ${cellDay}, ${year}`}
                aria-pressed={isSelected}
                className={`flex h-8 items-center justify-center rounded-sm text-xs font-medium transition-colors duration-editorial ${
                  isSelected
                    ? 'bg-bugle-blue font-semibold text-white'
                    : disabled
                      ? 'cursor-not-allowed text-slate-300 dark:text-slate-700'
                      : isToday
                        ? 'border border-bugle-blue text-bugle-blue hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-slate-800'
                        : 'text-bugle-ink hover:bg-bugle-bg hover:text-bugle-blue dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {cellDay}
              </button>
            );
          })}
        </div>
      </div>

      {/* Previous / Next Day Controls */}
      <div className="flex items-center justify-between gap-2 border-t border-bugle-border pt-3.5 dark:border-slate-800">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => onSelectDate(prevDay)}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-sm border border-bugle-border px-2.5 py-1.5 text-xs font-medium text-bugle-ink transition-colors hover:border-bugle-navy hover:text-bugle-navy disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous Day</span>
        </button>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => onSelectDate(nextDay)}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-sm border border-bugle-border px-2.5 py-1.5 text-xs font-medium text-bugle-ink transition-colors hover:border-bugle-navy hover:text-bugle-navy disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
        >
          <span>Next Day</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
