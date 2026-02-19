"use client";

import { Card } from "@/components/ui/Card";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/hooks/useHydrated";
import { formatDateTime, formatShortDate } from "@/lib/time";

export function Dashboard() {
  // Pulls persisted app data from store.
  const hydrated = useHydrated();
  const tasks = useAppStore((state) => state.tasks);
  const events = useAppStore((state) => state.events);

  // Wait until client hydration to avoid SSR/client mismatch with localStorage-backed data.
  if (!hydrated) {
    return <div className="text-sm text-[var(--muted)]">Loading…</div>;
  }

  // Shared "today" key used by event/task daily filters.
  const now = new Date();
  const todayKey = now.toDateString();

  // Upcoming due tasks sorted by due date.
  const upcomingTasks = [...tasks]
    .filter((task) => task.dueAt)
    .sort((a, b) => (a.dueAt ?? "").localeCompare(b.dueAt ?? ""))
    .slice(0, 5);

  // Calendar events that start today.
  const todayEvents = events.filter((event) => {
    const start = new Date(event.start);
    return start.toDateString() === todayKey;
  });

  // Scheduled tasks (task-specific schedule fields) that start today.
  const scheduledToday = tasks.filter((task) => {
    if (!task.scheduledStart) return false;
    return new Date(task.scheduledStart).toDateString() === todayKey;
  });

  // 🔥 IMPORTANT - Understand this
  // These counts power the board status summary cards.
  const counts = {
    todo: tasks.filter((task) => task.status === "todo").length,
    doing: tasks.filter((task) => task.status === "doing").length,
    done: tasks.filter((task) => task.status === "done").length,
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="md:col-span-2">
        <h2 className="font-display text-lg">Today</h2>
        <div className="mt-4 space-y-3">
          {todayEvents.length === 0 && scheduledToday.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No items scheduled today.</p>
          ) : (
            <>
              {todayEvents.map((event) => (
                <div key={event.id} className="chip rounded-lg px-3 py-2 text-sm">
                  <div className="font-medium">{event.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {formatDateTime(event.start)}
                  </div>
                </div>
              ))}
              {scheduledToday.map((task) => (
                <div key={task.id} className="chip rounded-lg px-3 py-2 text-sm">
                  <div className="font-medium">{task.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    Task · {formatDateTime(task.scheduledStart)}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-lg">Board snapshot</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span>Todo</span>
            <span className="font-semibold">{counts.todo}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Doing</span>
            <span className="font-semibold">{counts.doing}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Done</span>
            <span className="font-semibold">{counts.done}</span>
          </div>
        </div>
      </Card>

      <Card className="md:col-span-3">
        <h2 className="font-display text-lg">Next up</h2>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {/* 🧪 TRY EDITING THIS: change `slice(0, 5)` above to show more or fewer tasks. */}
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No upcoming deadlines.</p>
          ) : (
            upcomingTasks.map((task) => (
              <div key={task.id} className="chip rounded-lg px-3 py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{task.title}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {formatShortDate(task.dueAt)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

// File summary:
// - Responsible for overview metrics: today's items, board counts, and next deadlines.
// - Deeply understand how derived lists are built from raw tasks/events.
