"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { isPastDate, isSameCalendarDay } from "@/lib/rbm/schedule-data";

interface MiniCalendarProps {
  /** Any date within the month currently displayed. */
  monthDate: Date;
  onMonthChange: (date: Date) => void;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  /** Days (of THIS displayed month) that should show a small event-dot indicator. */
  markedDays: Set<number>;
  todayDate: Date;
  years?: number[];
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DEFAULT_YEARS = Array.from({ length: 11 }, (_, i) => 2021 + i);

/**
 * A clean, self-contained single-select month calendar — hand-built to match
 * this app's existing design system (no react-day-picker/Radix dependency).
 */
export function MiniCalendar({
  monthDate,
  onMonthChange,
  selectedDate,
  onSelectDate,
  markedDays,
  todayDate,
  years = DEFAULT_YEARS,
}: MiniCalendarProps) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const blanks = Array.from({ length: firstDayOfWeek }, () => null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const gridSlots = [...blanks, ...days];

  function goToMonth(offset: number) {
    onMonthChange(new Date(year, month + offset, 1));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goToMonth(-1)}
          className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition shrink-0"
          title="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <select
            value={month}
            onChange={(e) => onMonthChange(new Date(year, parseInt(e.target.value, 10), 1))}
            className="bg-white border border-slate-200 text-xs font-bold text-slate-800 rounded-lg px-2 py-1.5 focus:ring-amber-500 outline-none cursor-pointer"
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => onMonthChange(new Date(parseInt(e.target.value, 10), month, 1))}
            className="bg-white border border-slate-200 text-xs font-bold text-slate-800 rounded-lg px-2 py-1.5 focus:ring-amber-500 outline-none cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => goToMonth(1)}
          className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition shrink-0"
          title="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase py-1 tracking-wide">
            {d.slice(0, 3)}
          </div>
        ))}

        {gridSlots.map((day, i) => {
          if (!day) return <div key={i} className="h-10" />;

          const slotDate = new Date(year, month, day);
          const isSelected = isSameCalendarDay(slotDate, selectedDate);
          const isToday = isSameCalendarDay(slotDate, todayDate);
          const isPast = isPastDate(slotDate, todayDate);
          const hasEvents = markedDays.has(day);

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectDate(slotDate)}
              title={isPast ? "Past date — view only" : `Select ${MONTH_NAMES[month]} ${day}`}
              className={cn(
                "h-10 rounded-lg flex flex-col items-center justify-center relative text-sm font-bold transition-all",
                isSelected
                  ? "bg-slate-900 text-white shadow-sm"
                  : isToday
                  ? "bg-amber-50 text-amber-800 border border-amber-300"
                  : isPast
                  ? "text-slate-300 hover:bg-slate-50"
                  : "text-slate-700 hover:bg-amber-50 hover:border hover:border-amber-200"
              )}
            >
              {day}
              {hasEvents && (
                <span
                  className={cn(
                    "absolute bottom-1 w-1.5 h-1.5 rounded-full",
                    isSelected ? "bg-amber-400" : isPast ? "bg-slate-300" : "bg-amber-500"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
