"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/hooks/useHydrated";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { TaskModal } from "@/components/tasks/TaskModal";
import { formatShortDate } from "@/lib/time";
import type { Task } from "@/lib/model";

// Filter options for the current list view.
type Filter = "all" | "active" | "done";

export function TodoList() {
  // Store selectors keep the component subscribed only to the data/actions it uses.
  const hydrated = useHydrated();
  const tasks = useAppStore((state) => state.tasks);
  const addTask = useAppStore((state) => state.addTask);
  const updateTask = useAppStore((state) => state.updateTask);

  // Local UI state for list controls and inline editing.
  const [filter, setFilter] = useState<Filter>("all");
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | undefined>();

  // 🔥 IMPORTANT - Understand this
  // UI order is derived from status + explicit `order` values saved in the store.
  const ordered = useMemo(
    () =>
      [...tasks].sort((a, b) => {
        if (a.status === b.status) return a.order - b.order;
        return a.status.localeCompare(b.status);
      }),
    [tasks]
  );

  // Applies current filter without mutating source tasks.
  const filtered = ordered.filter((task) => {
    if (filter === "all") return true;
    if (filter === "active") return task.status !== "done";
    return task.status === "done";
  });

  // Adds a new task from the quick input.
  function handleAdd() {
    if (!draft.trim()) return;
    addTask({ title: draft.trim(), status: "todo" });
    setDraft("");
  }

  // 🧪 TRY EDITING THIS
  // Switch "todo" to "doing" here if you want completed tasks to bounce back to in-progress.
  function handleToggle(task: Task) {
    updateTask(task.id, { status: task.status === "done" ? "todo" : "done" });
  }

  // Starts inline title editing for one row.
  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditingTitle(task.title);
  }

  // Persists inline title edit.
  function saveEdit() {
    if (!editingId) return;
    if (!editingTitle.trim()) return;
    updateTask(editingId, { title: editingTitle.trim() });
    setEditingId(null);
  }

  // Hydration guard prevents mismatch while Zustand rehydrates persisted state.
  if (!hydrated) {
    return <div className="text-sm text-[var(--muted)]">Loading…</div>;
  }

  return (
    <div className="space-y-4">
      {/* Quick add + filter controls */}
      <div className="card rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Add a task..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
            }}
          />
          <Button onClick={handleAdd}>Add</Button>
        </div>
        {/* 🧪 TRY EDITING THIS: Add another filter mode and update `filtered` logic above. */}
        <div className="mt-3 flex gap-2 text-xs">
          {(["all", "active", "done"] as Filter[]).map((value) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-full px-3 py-1 ${
                filter === value
                  ? "bg-[var(--accent-soft)] text-[var(--fg)]"
                  : "text-[var(--muted)] hover:bg-black/5"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="card rounded-2xl p-4">
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Nothing to show yet.</p>
          ) : (
            filtered.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-white px-3 py-2"
              >
                <div className="flex items-center gap-3">
                  {/* 🔥 IMPORTANT - Understand this: Checkbox writes directly to canonical task status. */}
                  <input
                    type="checkbox"
                    checked={task.status === "done"}
                    onChange={() => handleToggle(task)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  {editingId === task.id ? (
                    <input
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={saveEdit}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit();
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      className="rounded-md border border-[var(--border)] px-2 py-1 text-sm"
                      autoFocus
                    />
                  ) : (
                    <button
                      onClick={() => startEdit(task)}
                      className={`text-left text-sm ${
                        task.status === "done"
                          ? "text-[var(--muted)] line-through"
                          : "text-[var(--fg)]"
                      }`}
                    >
                      {task.title}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  {task.dueAt && <span>{formatShortDate(task.dueAt)}</span>}
                  {/* Opens full edit modal for fields not handled inline. */}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedTask(task)}
                  >
                    Details
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail modal for editing all task fields */}
      <TaskModal
        open={!!selectedTask}
        onClose={() => setSelectedTask(undefined)}
        task={selectedTask}
      />
    </div>
  );
}

// File summary:
// - Responsible for task quick-add, filtering, inline edits, and opening task details.
// - Deeply understand derived ordering/filtering and where store updates are triggered.
