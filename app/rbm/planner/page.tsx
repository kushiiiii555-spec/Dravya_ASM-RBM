"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  Plus,
  Clock,
  StickyNote,
  Users,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { AddEventModal } from "@/components/rbm/add-event-modal";
import { MiniCalendar } from "@/components/rbm/mini-calendar";
import { cn } from "@/lib/utils";
import {
  initialScheduleEvents,
  getEventsForDate,
  getTypeMeta,
  MOCK_TODAY_DAY,
  CURRENT_MONTH_INDEX,
  CURRENT_YEAR,
  isPastDate,
  isTodayDate,
  canScheduleAt,
  type ScheduleEvent,
} from "@/lib/rbm/schedule-data";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const YEARS = Array.from({ length: 11 }, (_, i) => 2021 + i);
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfMondayWeek(date: Date) {
  const d = new Date(date);
  const dayOfWeek = d.getDay();
  const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function RBMPlannerPage() {
  const mockToday = useMemo(() => new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX, MOCK_TODAY_DAY), []);
  const [events, setEvents] = useState<ScheduleEvent[]>(initialScheduleEvents);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(mockToday);
  const [stripStartDate, setStripStartDate] = useState(startOfMondayWeek(mockToday));
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX, 1));
  const [notice, setNotice] = useState("");

  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1).getDay();
  const calendarSlots = [
    ...Array.from({ length: firstDayOfMonth }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedIsPast = isPastDate(selectedDate, mockToday);
  const selectedIsToday = isTodayDate(selectedDate, mockToday);
  const selectedCanSchedule = canScheduleAt(selectedDate).ok;

  const markedDays = useMemo(() => {
    const days = new Set<number>();
    events.forEach((event) => {
      const month = event.month ?? CURRENT_MONTH_INDEX;
      const year = event.year ?? CURRENT_YEAR;
      if (month === calendarMonth && year === calendarYear) days.add(event.day);
    });
    return days;
  }, [events, calendarMonth, calendarYear]);

  const dayEvents = getEventsForDate(events, selectedDate);
  const filteredAgenda = dayEvents.filter((event) => {
    const q = searchTerm.toLowerCase();
    if (!q) return true;
    return (
      event.title.toLowerCase().includes(q) ||
      event.category.toLowerCase().includes(q) ||
      event.attendees.toLowerCase().includes(q) ||
      event.notes.toLowerCase().includes(q)
    );
  });

  const completedCount = filteredAgenda.filter((e) => e.status === "Completed").length;
  const remainingCount = filteredAgenda.filter((e) => e.status === "Upcoming").length;

  const visibleStripDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(stripStartDate);
    d.setDate(d.getDate() + i);
    return {
      dateObj: d,
      day: d.getDate(),
      dayName: WEEKDAY_LABELS[d.getDay()],
      count: getEventsForDate(events, d).length,
      isToday: isSameDay(d, mockToday),
      isSelected: isSameDay(d, selectedDate),
      isPast: isPastDate(d, mockToday),
    };
  });

  function shiftStrip(direction: "prev" | "next") {
    const next = new Date(stripStartDate);
    next.setDate(next.getDate() + (direction === "next" ? 7 : -7));
    setStripStartDate(next);
  }

  function selectDate(date: Date) {
    setSelectedDate(date);
    setStripStartDate(startOfMondayWeek(date));
    setCalendarDate(new Date(date.getFullYear(), date.getMonth(), 1));
    setNotice("");
  }

  function openMonthCalendar() {
    setCalendarDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    setIsCalendarModalOpen(true);
  }

  function handleCalendarDayClick(day: number) {
    const next = new Date(calendarYear, calendarMonth, day);
    selectDate(next);
    setIsCalendarModalOpen(false);
    if (canScheduleAt(next).ok) {
      setIsAddModalOpen(true);
    } else {
      setNotice("This date has already passed. You can review events but cannot schedule new ones.");
    }
  }

  function tryOpenAddModal() {
    if (!canScheduleAt(selectedDate).ok) {
      setNotice("This date has already passed. You can review events but cannot schedule new ones.");
      return;
    }
    setNotice("");
    setIsAddModalOpen(true);
  }

  function handleAddEvent(newEvent: Omit<ScheduleEvent, "id" | "status">) {
    setEvents((prev) => [...prev, { ...newEvent, id: `SCH-NEW-${prev.length + 1}-${Date.now()}`, status: "Upcoming" }]);
  }

  function handleDeleteEvent(id: string) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7]">
      <header className="py-4 bg-white border-b border-slate-200 px-8 flex flex-col md:flex-row md:items-center justify-between shrink-0 sticky top-0 z-10 gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openMonthCalendar}
            className="p-2 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors shadow-sm cursor-pointer"
            title="View Month"
          >
            <CalendarDays className="w-6 h-6 text-amber-500" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-900">Regional Business Manager Planner</h1>
            <p className="text-xs text-slate-500">Personal schedule, 1:1s & region reviews</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search events or tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-slate-50 border-slate-200 h-9 text-sm focus:ring-amber-500 rounded-lg shadow-sm"
            />
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={openMonthCalendar}
            className="h-9 font-bold border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800"
          >
            <CalendarDays className="w-4 h-4 mr-1.5 text-amber-500" /> View Month
          </Button>
          <Button
            size="sm"
            onClick={tryOpenAddModal}
            disabled={!selectedCanSchedule}
            title={selectedCanSchedule ? "Add a new event" : "Cannot schedule on a past date"}
            className="h-9 bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4 mr-1.5" /> New Event
          </Button>
        </div>
      </header>

      <div className="p-6 lg:p-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6 min-w-0">
            <Card className="bg-white border-none shadow-sm rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">This Week</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {MONTHS[stripStartDate.getMonth()]} {stripStartDate.getDate()} –{" "}
                      {visibleStripDays[6]
                        ? `${MONTHS[visibleStripDays[6].dateObj.getMonth()]} ${visibleStripDays[6].day}, ${visibleStripDays[6].dateObj.getFullYear()}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={openMonthCalendar}
                    className="h-8 text-xs font-bold border-slate-200"
                  >
                    <CalendarDays className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> View Month
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => shiftStrip("prev")}
                    className="h-9 w-9 text-slate-400 shrink-0 hover:bg-amber-50 hover:text-amber-600"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  <div className="flex gap-2 flex-1">
                    {visibleStripDays.map((item) => (
                      <button
                        key={item.dateObj.toISOString()}
                        type="button"
                        onClick={() => selectDate(item.dateObj)}
                        className={cn(
                          "flex-1 flex flex-col items-center py-3 px-2 rounded-xl transition min-w-0",
                          item.isSelected
                            ? "bg-amber-500 text-slate-900 shadow-md"
                            : item.isToday
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : item.isPast
                            ? "bg-slate-50 text-slate-400 hover:bg-slate-100"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                        )}
                      >
                        <span
                          className={cn(
                            "text-[11px] uppercase",
                            item.isSelected ? "text-amber-900 font-bold" : "text-slate-400 font-medium"
                          )}
                        >
                          {item.dayName}
                        </span>
                        <span className="text-lg font-bold mt-0.5">{item.day}</span>
                        <span
                          className={cn(
                            "text-[10px] mt-1 px-1.5 py-0.5 rounded-full font-medium",
                            item.isSelected
                              ? "bg-amber-700 text-white"
                              : item.isPast
                              ? "bg-white border border-slate-100 text-slate-400"
                              : "bg-white border border-slate-200 text-slate-500"
                          )}
                        >
                          {item.count} {item.count === 1 ? "Task" : "Tasks"}
                        </span>
                      </button>
                    ))}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => shiftStrip("next")}
                    className="h-9 w-9 text-slate-400 shrink-0 hover:bg-amber-50 hover:text-amber-600"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {notice && (
              <div className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                {notice}
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                    Today&apos;s Timeline — {MONTHS[selectedDate.getMonth()].substring(0, 3)} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {filteredAgenda.length} Scheduled Commitments
                    {selectedIsPast ? " · Past date (view only)" : selectedIsToday ? " · Today" : ""}
                  </p>
                </div>
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                  {completedCount} Completed • {remainingCount} Remaining
                </Badge>
              </div>

              <div className="space-y-3">
                {filteredAgenda.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 text-slate-400 text-sm font-medium shadow-sm">
                    {searchTerm
                      ? `No events match "${searchTerm}".`
                      : selectedIsPast
                      ? "No events were scheduled on this day."
                      : "No events scheduled for this day."}
                    {!searchTerm && selectedCanSchedule && (
                      <div className="mt-3">
                        <Button size="sm" onClick={tryOpenAddModal} className="bg-slate-900 hover:bg-slate-800 text-white font-bold">
                          <Plus className="w-4 h-4 mr-1.5" /> Schedule Event
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  filteredAgenda.map((event) => {
                    const meta = getTypeMeta(event.category);
                    return (
                      <Card
                        key={event.id}
                        className={cn(
                          "border-none shadow-sm rounded-2xl bg-white transition hover:shadow-md hover:ring-2 hover:ring-amber-400/50",
                          event.status === "Completed" && "opacity-75"
                        )}
                      >
                        <CardContent className="p-5 flex items-start justify-between gap-4 relative group">
                          <div className="space-y-2 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              {meta.label && (
                                <Badge
                                  variant="outline"
                                  className={cn("text-[10px] uppercase font-bold tracking-wider", meta.badgeBg, meta.badgeText)}
                                >
                                  {meta.label}
                                </Badge>
                              )}
                              <h4 className="text-base font-bold text-slate-900">{event.title}</h4>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 pt-1 border-t border-slate-50">
                              <div className="flex items-center gap-1.5 pt-1">
                                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                                <span className="font-medium">{event.time}</span>
                              </div>
                              {event.notes && (
                                <div className="flex items-center gap-1.5 truncate pt-1">
                                  <StickyNote className="w-4 h-4 text-slate-400 shrink-0" />
                                  <span className="truncate font-medium">{event.notes}</span>
                                </div>
                              )}
                              {event.attendees && event.attendees !== "N/A" && (
                                <div className="flex items-center gap-1.5 sm:col-span-2 text-slate-500 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1">
                                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                                  <span>
                                    With: <strong className="text-slate-800">{event.attendees}</strong>
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 flex flex-col items-end gap-2">
                            <Badge
                              className={
                                event.status === "Completed"
                                  ? "bg-slate-100 text-slate-500 border-slate-200"
                                  : "bg-amber-50 text-amber-700 border-amber-300"
                              }
                              variant="outline"
                            >
                              {event.status}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteEvent(event.id)}
                              className="h-8 w-8 text-slate-300 hover:text-red-600 hover:bg-red-50 transition opacity-0 group-hover:opacity-100 mt-auto"
                              title="Delete Event"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <Card className="bg-white border-none shadow-sm rounded-2xl">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Month Calendar</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Jump to any date to review or schedule</p>
                </div>
                <CalendarDays className="w-4 h-4 text-amber-500" />
              </div>
              <CardContent className="p-5">
                <MiniCalendar
                  monthDate={calendarDate}
                  onMonthChange={setCalendarDate}
                  selectedDate={selectedDate}
                  onSelectDate={selectDate}
                  markedDays={markedDays}
                  todayDate={mockToday}
                  years={YEARS}
                />

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    {MONTHS[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                  </p>
                  {selectedIsPast ? (
                    <p className="text-[11px] text-slate-500">Past date — events can be reviewed but not added.</p>
                  ) : (
                    <Button
                      size="sm"
                      onClick={tryOpenAddModal}
                      className="w-full h-9 bg-slate-900 hover:bg-slate-800 text-white font-bold"
                    >
                      <Plus className="w-4 h-4 mr-1.5" /> Schedule Event
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <Modal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        title="View Month"
        description="Pick any month, then select a date. Future dates can be scheduled; past dates are view-only."
        className="max-w-xl"
      >
        <div className="mt-2 space-y-4">
          <div className="flex justify-center items-center bg-slate-50 p-3 rounded-xl border border-slate-100 gap-3 shadow-inner">
            <select
              value={calendarMonth}
              onChange={(e) => setCalendarDate(new Date(calendarYear, parseInt(e.target.value, 10), 1))}
              className="bg-white border border-slate-200 text-sm font-bold text-slate-800 rounded-lg px-3 py-2 focus:ring-amber-500 outline-none cursor-pointer shadow-sm"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={calendarYear}
              onChange={(e) => setCalendarDate(new Date(parseInt(e.target.value, 10), calendarMonth, 1))}
              className="bg-white border border-slate-200 text-sm font-bold text-slate-800 rounded-lg px-3 py-2 focus:ring-amber-500 outline-none cursor-pointer shadow-sm"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-2">
            {WEEKDAY_LABELS.map((day) => (
              <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                {day}
              </div>
            ))}
            {calendarSlots.map((day, i) => {
              const slotDate = day ? new Date(calendarYear, calendarMonth, day) : null;
              const isToday = slotDate ? isSameDay(slotDate, mockToday) : false;
              const isSelected = slotDate ? isSameDay(slotDate, selectedDate) : false;
              const isPast = slotDate ? isPastDate(slotDate, mockToday) : false;

              return (
                <button
                  key={i}
                  type="button"
                  disabled={!day}
                  onClick={() => day && handleCalendarDayClick(day)}
                  title={isPast ? "Past date — view only" : day ? "Select date" : undefined}
                  className={cn(
                    "h-12 rounded-xl flex items-center justify-center transition-all",
                    day
                      ? "bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50 cursor-pointer shadow-sm text-slate-700 font-bold"
                      : "bg-transparent border-transparent pointer-events-none",
                    isPast && !isSelected && "text-slate-300 bg-slate-50 border-slate-100 hover:border-slate-200 hover:bg-slate-50",
                    isSelected && "bg-slate-900 text-white border-slate-900 hover:bg-slate-900 hover:border-slate-900",
                    isToday && !isSelected && "ring-2 ring-amber-400 ring-offset-2 text-amber-700 bg-amber-50"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </Modal>

      <AddEventModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        selectedDate={selectedDate}
        onAdd={handleAddEvent}
      />
    </div>
  );
}
