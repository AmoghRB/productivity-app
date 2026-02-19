"use client";

import { useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin, { EventResizeDoneArg } from "@fullcalendar/interaction";
import type { DateSelectArg, EventClickArg, EventDropArg, EventInput } from "@fullcalendar/core";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/hooks/useHydrated";
import { EventModal } from "@/components/calendar/EventModal";
import type { CalendarEvent } from "@/lib/model";

export function CalendarView() {
  // Reads events/tasks and update action from the central store.
  const hydrated = useHydrated();
  const events = useAppStore((state) => state.events);
  const tasks = useAppStore((state) => state.tasks);
  const updateEvent = useAppStore((state) => state.updateEvent);

  // Local modal editing state.
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | undefined>();
  const [range, setRange] = useState<{ start?: string; end?: string }>({});

  // 🔥 IMPORTANT - Understand this
  // Calendar combines standalone events + task schedule blocks into one visual feed.
  const calendarEvents = useMemo<EventInput[]>(() => {
    const taskEvents = tasks
      .filter((task) => task.scheduledStart)
      .map((task) => ({
        id: `task-${task.id}`,
        title: task.title,
        start: task.scheduledStart!,
        end: task.scheduledEnd,
        allDay: false,
        editable: false,
        className: "event-task",
      }));

    const standalone = events.map((event) => ({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      allDay: event.allDay,
    }));

    return [...standalone, ...taskEvents];
  }, [events, tasks]);

  // Opens modal in "create" mode from calendar date selection.
  function handleSelect(arg: DateSelectArg) {
    setEditing(undefined);
    setRange({ start: arg.startStr, end: arg.endStr });
    setModalOpen(true);
  }

  // Opens modal in "edit" mode when clicking a standalone event.
  // Task-generated events are read-only in this view.
  function handleEventClick(arg: EventClickArg) {
    const eventId = arg.event.id;
    if (eventId.startsWith("task-")) return;
    const event = events.find((item) => item.id === eventId);
    if (!event) return;
    setEditing(event);
    setRange({});
    setModalOpen(true);
  }

  // Persists drag/resize updates for standalone events.
  // 🔥 IMPORTANT - Understand this
  // Task-backed events are excluded to avoid writing into task schedule fields here.
  function handleEventDrop(arg: EventDropArg | EventResizeDoneArg) {
    const eventId = arg.event.id;
    if (eventId.startsWith("task-")) return;
    updateEvent(eventId, {
      start: arg.event.start?.toISOString(),
      end: arg.event.end?.toISOString(),
      allDay: arg.event.allDay,
    });
  }

  // Prevents hydration mismatch while store data rehydrates on the client.
  if (!hydrated) {
    return <div className="text-sm text-[var(--muted)]">Loading…</div>;
  }

  return (
    <div className="card rounded-2xl p-4">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        // 🧪 TRY EDITING THIS
        // Change to `timeGridWeek` if you want week view as the default entry experience.
        initialView="dayGridMonth"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        height="auto"
        selectable
        editable
        events={calendarEvents}
        select={handleSelect}
        eventClick={handleEventClick}
        eventDrop={handleEventDrop}
        eventResize={handleEventDrop}
      />
      {/* Modal handles both create and edit flows */}
      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={editing}
        initialStart={range.start}
        initialEnd={range.end}
      />
    </div>
  );
}

// File summary:
// - Responsible for calendar rendering, event selection, and event drag/resize persistence.
// - Deeply understand event source mapping (task vs standalone) and edit restrictions.
