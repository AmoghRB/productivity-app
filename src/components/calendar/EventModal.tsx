"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import type { CalendarEvent, Task } from "@/lib/model";
import { fromInputDateTime, toInputDateTime } from "@/lib/time";

type EventModalProps = {
  open: boolean;
  onClose: () => void;
  event?: CalendarEvent;
  initialStart?: string;
  initialEnd?: string;
};

export function EventModal({ open, onClose, event, initialStart, initialEnd }: EventModalProps) {
  // Store actions + task list for linking events to tasks.
  const addEvent = useAppStore((state) => state.addEvent);
  const updateEvent = useAppStore((state) => state.updateEvent);
  const deleteEvent = useAppStore((state) => state.deleteEvent);
  const tasks = useAppStore((state) => state.tasks);

  // Computes initial form values for create or edit mode.
  const initial = useMemo(
    () => ({
      title: event?.title ?? "",
      start: toInputDateTime(event?.start ?? initialStart),
      end: toInputDateTime(event?.end ?? initialEnd),
      allDay: event?.allDay ?? false,
      taskId: event?.taskId ?? "",
    }),
    [event, initialStart, initialEnd]
  );

  // Controlled form state.
  const [title, setTitle] = useState(initial.title);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [allDay, setAllDay] = useState(initial.allDay);
  const [taskId, setTaskId] = useState(initial.taskId);

  // 🔥 IMPORTANT - Understand this
  // Re-syncs form values each time modal opens so stale edits do not leak between sessions.
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitle(initial.title);
    setStart(initial.start);
    setEnd(initial.end);
    setAllDay(initial.allDay);
    setTaskId(initial.taskId);
  }, [open, initial]);

  // Saves as update when editing, or create when no event is passed.
  function handleSave() {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      start: fromInputDateTime(start) ?? new Date().toISOString(),
      end: fromInputDateTime(end),
      allDay,
      taskId: taskId || undefined,
    };
    if (event) {
      updateEvent(event.id, payload);
    } else {
      addEvent(payload);
    }
    onClose();
  }

  // Deletes only in edit mode.
  function handleDelete() {
    if (!event) return;
    deleteEvent(event.id);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={event ? "Edit Event" : "New Event"}>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-[var(--muted)]">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--muted)]">Start</label>
            {/* 🧪 TRY EDITING THIS: switch to `date` input if you want date-only planning. */}
            <Input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--muted)]">End</label>
            <Input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
          <input
            type="checkbox"
            checked={allDay}
            onChange={(e) => setAllDay(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          All day
        </label>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-[var(--muted)]">Link to task</label>
          <select
            className="h-10 w-full rounded-md border border-[var(--border)] bg-white px-3 text-sm"
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
          >
            <option value="">None</option>
            {tasks.map((task: Task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between pt-2">
          {event ? (
            <Button variant="ghost" onClick={handleDelete}>
              Delete
            </Button>
          ) : (
            <span className="text-xs text-[var(--muted)]">Drag to move or resize later.</span>
          )}
          <Button onClick={handleSave}>{event ? "Save" : "Add Event"}</Button>
        </div>
      </div>
    </Modal>
  );
}

// File summary:
// - Responsible for creating, editing, and deleting standalone calendar events.
// - Deeply understand modal form re-initialization and datetime conversion before persistence.
