"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { asmDirectory } from "@/lib/rbm/asm-data";
import {
  ASSIGNABLE_EVENT_TYPES,
  canScheduleAt,
  isAssignableEventType,
  isPastDate,
  seniorManagers,
  type ScheduleEvent,
} from "@/lib/rbm/schedule-data";

interface AddEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  onAdd: (event: Omit<ScheduleEvent, "id" | "status">) => void;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function AddEventModal({ open, onOpenChange, selectedDate, onAdd }: AddEventModalProps) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("11:00 AM – 12:00 PM");
  const [type, setType] = useState("");
  const [asmAssigned, setAsmAssigned] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const showAssignment = isAssignableEventType(type);
  const dateBlocked = isPastDate(selectedDate);
  const timeCheck = canScheduleAt(selectedDate, time);
  const blockedReason = dateBlocked
    ? "Past dates cannot be scheduled. Choose today or a future date."
    : timeCheck.ok
    ? ""
    : timeCheck.reason ?? "";

  useEffect(() => {
    if (open) {
      setTitle("");
      setTime("11:00 AM – 12:00 PM");
      setType("");
      setAsmAssigned("");
      setNotes("");
      setError("");
    }
  }, [open]);

  function handleTypeChange(value: string) {
    setType(value);
    if (!isAssignableEventType(value)) {
      setAsmAssigned("");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const check = canScheduleAt(selectedDate, time);
    if (!check.ok) {
      setError(check.reason ?? "This slot cannot be scheduled.");
      return;
    }

    const assignable = isAssignableEventType(type);
    const assignment = assignable ? asmAssigned : "";

    onAdd({
      day: selectedDate.getDate(),
      month: selectedDate.getMonth(),
      year: selectedDate.getFullYear(),
      time,
      title: title.trim(),
      category: type.trim(),
      notes: notes.trim(),
      attendees: assignment,
      asmAssigned: assignment,
    });
    onOpenChange(false);
  }

  return (
    <Modal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Add Schedule Meeting / Important Task"
      description={`Booking slot for ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getDate()}, ${selectedDate.getFullYear()}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4 mt-2">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">Meeting / Visit Title</label>
          <Input
            required
            autoFocus
            placeholder="e.g. ASM Performance Review"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xs focus:ring-amber-500 bg-slate-50 h-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="event-type" className="text-xs font-semibold text-slate-700">
              Event Type
            </label>
            <Input
              id="event-type"
              list="event-type-options"
              placeholder="e.g. Meeting, Visit, Audit"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="text-xs focus:ring-amber-500 bg-slate-50 h-9"
            />
            <datalist id="event-type-options">
              {ASSIGNABLE_EVENT_TYPES.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Time Window</label>
            <Input
              placeholder="11:00 AM – 12:00 PM"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="text-xs focus:ring-amber-500 bg-slate-50 h-9"
            />
          </div>
        </div>

        {showAssignment && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Assignment</label>
            <select
              value={asmAssigned}
              onChange={(e) => setAsmAssigned(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-md p-2 focus:ring-amber-500 outline-none h-9"
            >
              <option value="">Select who this is with</option>
              <optgroup label="Senior Managers">
                {seniorManagers.map((sm) => (
                  <option key={sm.id} value={sm.name}>
                    {sm.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="ASMs">
                <option value="All ASMs">All ASMs</option>
                {asmDirectory.map((asm) => (
                  <option key={asm.id} value={asm.name}>
                    {asm.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="event-notes" className="text-xs font-semibold text-slate-700">
            Notes
          </label>
          <textarea
            id="event-notes"
            rows={3}
            placeholder="Brief discussion topics or reminders…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full min-h-[72px] resize-y rounded-lg border border-input bg-slate-50 px-2.5 py-2 text-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>

        {(error || blockedReason) && (
          <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error || blockedReason}
          </p>
        )}

        <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs font-bold">
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={!!blockedReason}
            className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs px-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Event
          </Button>
        </div>
      </form>
    </Modal>
  );
}
