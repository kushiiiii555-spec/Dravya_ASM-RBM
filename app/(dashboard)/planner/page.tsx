"use client";

import { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Trash2,
  CalendarDays, // New icon
  Search,       // New icon
  Plus          // New icon
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

const initialAgendaItems = [
  {
    id: "EV-01",
    time: "09:30 AM - 10:15 AM",
    title: "ASM Morning Territory Standup",
    type: "Team Meeting",
    location: "Google Meet / Virtual Hub",
    attendees: "All 12 Medical Reps",
    status: "Completed",
    category: "internal",
  },
  {
    id: "EV-02",
    time: "10:30 AM - 11:45 AM",
    title: "Joint Field Call with Meera V.",
    type: "Joint Visit",
    location: "City General Hospital, Jayanagar",
    attendees: "Dr. Sarah Wilson (Cardiologist)",
    status: "Completed",
    category: "visit",
  },
  {
    id: "EV-03",
    time: "02:00 PM - 03:00 PM",
    title: "Joint KOL Discussion with Rajesh K.",
    type: "Joint Visit",
    location: "Mehta Clinic, Indiranagar",
    attendees: "Dr. Arpan Mehta (Consultant Physician)",
    status: "Upcoming",
    category: "visit",
  },
  {
    id: "EV-04",
    time: "04:30 PM - 05:30 PM",
    title: "Secondary Liquidation & Stockist Review",
    type: "Stockist Audit",
    location: "Apollo Main Distribution Hub",
    attendees: "Mr. K. Sharma (Head Stockist)",
    status: "Upcoming",
    category: "audit",
  },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Generate years from 2021 to 2031 (-5 to +5 from 2026)
const YEARS = Array.from({ length: 11 }, (_, i) => 2021 + i);

export default function PlannerPage() {
  const [agenda, setAgenda] = useState(initialAgendaItems);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Date States
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 7, 27)); // Aug 27, 2026
  const [stripStartDate, setStripStartDate] = useState(new Date(2026, 7, 24)); // Starts on Monday, Aug 24
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 7, 1)); 

  // Form state
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("Meeting"); // Default Dropdown value
  const [time, setTime] = useState("11:00 AM - 12:00 PM");

  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();

  // 10-Year Calendar Math
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const blanks = Array.from({ length: firstDayOfMonth }, () => null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const allGridSlots = [...blanks, ...days];

  // Horizontal Strip Math
  const shiftStrip = (direction: "prev" | "next") => {
    const newDate = new Date(stripStartDate);
    newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
    setStripStartDate(newDate);
  };

  const getTaskCount = (date: Date) => {
    if (date.getDay() === 0) return 0; // 0 tasks on Sunday
    return (date.getDate() % 5) + 2; // Mock dynamic data
  };

  const visibleStripDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(stripStartDate);
    d.setDate(d.getDate() + i);
    return {
      dateObj: d,
      day: d.getDate(),
      dayName: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()],
      count: getTaskCount(d),
      isToday: d.toDateString() === new Date(2026, 7, 27).toDateString(), // Mock "Today"
      isSelected: d.toDateString() === selectedDate.toDateString()
    };
  });

  // Handlers
  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => setCalendarDate(new Date(currentYear, parseInt(e.target.value), 1));
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => setCalendarDate(new Date(parseInt(e.target.value), currentMonth, 1));

  const handleDayClick = (day: number) => {
    const newSelected = new Date(currentYear, currentMonth, day);
    setSelectedDate(newSelected);
    
    // Auto-shift the horizontal strip to the week of the selected date
    const newStripStart = new Date(newSelected);
    const dayOfWeek = newStripStart.getDay();
    const diff = newStripStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday
    newStripStart.setDate(diff);
    setStripStartDate(newStripStart);

    setIsCalendarModalOpen(false); // Close calendar
    setIsModalOpen(true); // Open the Add Event form
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const newEvent = {
      id: `EV-0${agenda.length + 1}`,
      time,
      title,
      type: eventType,
      location: "TBD", // Hidden by default for new tasks
      attendees: "N/A", // Hidden by default for new tasks
      status: "Upcoming",
      category: eventType === "Meeting" ? "internal" : "visit",
    };

    setAgenda([...agenda, newEvent]);
    setIsModalOpen(false);
    setTitle("");
    setEventType("Meeting");
  };

  const handleDeleteEvent = (id: string) => {
    setAgenda(agenda.filter(event => event.id !== id));
  };

  const filteredAgenda = agenda.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    event.type.toLowerCase().includes(searchTerm.toLowerCase()) || 
    event.attendees.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7]">
      
      {/* ======================================================== */}
      {/* NEW STANDARDIZED HEADER                                  */}
      {/* ======================================================== */}
      <header className="py-4 bg-white border-b border-slate-200 px-8 flex flex-col md:flex-row md:items-center justify-between shrink-0 sticky top-0 z-10 gap-4">
        <div className="flex items-center gap-3">
          {/* Calendar icon acts as a quick trigger for the calendar modal */}
          <button 
            onClick={() => setIsCalendarModalOpen(true)} 
            className="p-2 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors shadow-sm cursor-pointer"
            title="Open Calendar"
          >
            <CalendarDays className="w-6 h-6 text-amber-500" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-900">Area Sales Manager Planner</h1>
            <p className="text-xs text-slate-500">Field Schedule & Joint Visit Calendar</p>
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
            onClick={() => setIsModalOpen(true)}
            className="h-9 bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> New Event
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <div className="p-8 space-y-6 max-w-4xl mx-auto w-full">
        
        {/* Dynamic Sliding Weekly Day Selector Strip */}
        <Card className="bg-white border-none shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 overflow-x-auto">
              <Button variant="ghost" size="icon" onClick={() => shiftStrip('prev')} className="h-8 w-8 text-slate-400 shrink-0 hover:bg-amber-50 hover:text-amber-600">
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <div className="flex gap-2 flex-1 justify-around min-w-[500px]">
                {visibleStripDays.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(item.dateObj)}
                    className={`flex-1 flex flex-col items-center p-3 rounded-xl transition ${
                      item.isSelected
                        ? "bg-amber-500 text-slate-900 shadow-md"
                        : item.isToday
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    <span className={`text-[11px] uppercase ${item.isSelected ? "text-amber-900 font-bold" : "text-slate-400 font-medium"}`}>
                      {item.dayName}
                    </span>
                    <span className="text-lg font-bold mt-0.5">{item.day}</span>
                    <span
                      className={`text-[10px] mt-1 px-1.5 py-0.2 rounded-full font-medium ${
                        item.isSelected
                          ? "bg-amber-700 text-white"
                          : "bg-white border border-slate-200 text-slate-500"
                      }`}
                    >
                      {item.count} Tasks
                    </span>
                  </button>
                ))}
              </div>

              <Button variant="ghost" size="icon" onClick={() => shiftStrip('next')} className="h-8 w-8 text-slate-400 shrink-0 hover:bg-amber-50 hover:text-amber-600">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Timeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Today's Timeline — {MONTHS[selectedDate.getMonth()].substring(0,3)} {selectedDate.getDate()}, {selectedDate.getFullYear()}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{filteredAgenda.length} Scheduled Commitments</p>
            </div>
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
              {filteredAgenda.filter((e) => e.status === "Completed").length} Completed •{" "}
              {filteredAgenda.filter((e) => e.status === "Upcoming").length} Remaining
            </Badge>
          </div>

          <div className="space-y-3">
            {filteredAgenda.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-100 text-slate-400 text-sm font-medium">
                {searchTerm ? `No events match "${searchTerm}".` : "No events scheduled for this day."}
              </div>
            ) : (
              filteredAgenda.map((event) => (
                <Card
                  key={event.id}
                  className={`border-none shadow-sm rounded-2xl bg-white transition hover:shadow-md hover:ring-2 hover:ring-amber-400/50 ${
                    event.status === "Completed" ? "opacity-75" : ""
                  }`}
                >
                  <CardContent className="p-5 flex items-start justify-between gap-4 relative group">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`text-[10px] uppercase font-bold tracking-wider ${
                            event.category === "visit"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : event.category === "audit"
                              ? "bg-orange-50 text-orange-700 border-orange-200"
                              : "bg-purple-50 text-purple-700 border-purple-200"
                          }`}
                        >
                          {event.type}
                        </Badge>
                        <h4 className="text-base font-bold text-slate-900">{event.title}</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 pt-1 border-t border-slate-50">
                        <div className="flex items-center gap-1.5 pt-1">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="font-medium">{event.time}</span>
                        </div>
                        {event.location !== "TBD" && (
                          <div className="flex items-center gap-1.5 truncate pt-1">
                            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                            <span className="truncate font-medium">{event.location}</span>
                          </div>
                        )}
                        {event.attendees !== "N/A" && (
                          <div className="flex items-center gap-1.5 sm:col-span-2 text-slate-500 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1">
                            <Users className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>With: <strong className="text-slate-800">{event.attendees}</strong></span>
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
              ))
            )}
          </div>
        </div>
      </div>

      {/* 10-Year Calendar Modal */}
      <Modal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        title="Calendar Navigation"
        description="Select any date to schedule a new event or view timeline."
      >
        <div className="mt-2 space-y-4">
          <div className="flex justify-center items-center bg-slate-50 p-3 rounded-xl border border-slate-100 gap-3 shadow-inner">
            <select 
              value={currentMonth} 
              onChange={handleMonthChange}
              className="bg-white border border-slate-200 text-sm font-bold text-slate-800 rounded-lg px-3 py-2 focus:ring-amber-500 outline-none cursor-pointer shadow-sm"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>

            <select 
              value={currentYear} 
              onChange={handleYearChange}
              className="bg-white border border-slate-200 text-sm font-bold text-slate-800 rounded-lg px-3 py-2 focus:ring-amber-500 outline-none cursor-pointer shadow-sm"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
              <div key={i} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{day}</div>
            ))}
            
            {allGridSlots.map((day, i) => {
              const isToday = day === 27 && currentMonth === 7 && currentYear === 2026; 

              return (
                <div 
                  key={i} 
                  onClick={() => day && handleDayClick(day)}
                  className={`h-12 rounded-xl flex items-center justify-center transition-all ${
                    day 
                      ? "bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50 cursor-pointer shadow-sm text-slate-700 font-bold" 
                      : "bg-transparent border-transparent"
                  } ${isToday ? "ring-2 ring-amber-400 ring-offset-2 text-amber-700 bg-amber-50" : ""}`}
                >
                  {day}
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Add Schedule Meeting / Important Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Schedule Meeting / Important Task"
        description={`Booking slot for ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getDate()}, ${selectedDate.getFullYear()}`}
      >
        <form onSubmit={handleAddEvent} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Meeting / Visit Title</label>
            <Input
              required
              placeholder="e.g. Call with Rajesh"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-xs focus:ring-amber-500 bg-slate-50 h-9"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-md p-2 focus:ring-amber-500 outline-none h-9"
              >
                <option value="Meeting">Meeting</option>
                <option value="Schedule">Schedule</option>
                <option value="Important Task">Important Task</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Time Window</label>
              <Input
                placeholder="11:00 AM - 12:00 PM"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="text-xs focus:ring-amber-500 bg-slate-50 h-9"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
              className="text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs px-6"
            >
              Save Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}