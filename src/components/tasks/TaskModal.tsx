"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import type { Priority, Task, TaskStatus } from "@/lib/model";
import { fromInputDateTime, toInputDateTime } from "@/lib/time";

type TaskModalProps = {
  open: boolean;
  onClose: () => void;
  task?: Task;
  defaultStatus?: TaskStatus;
};

// Priority options for the select dropdown.
const priorities = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export function TaskModal({ open, onClose, task, defaultStatus }: TaskModalProps) {
  // Store actions for task lifecycle operations.
  const addTask = useAppStore((state) => state.addTask);
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);

  // Derives form defaults from incoming task/edit mode or creation defaults.
  const initial = useMemo(
    () => ({
      title: task?.title ?? "",
      notes: task?.notes ?? "",
      status: task?.status ?? defaultStatus ?? "todo",
      priority: task?.priority ?? "medium",
      dueAt: toInputDateTime(task?.dueAt),
      scheduledStart: toInputDateTime(task?.scheduledStart),
      scheduledEnd: toInputDateTime(task?.scheduledEnd),
    }),
    [task, defaultStatus]
  );

  // Controlled form fields.
  const [title, setTitle] = useState(initial.title);
  const [notes, setNotes] = useState(initial.notes);
  const [status, setStatus] = useState<TaskStatus>(initial.status);
  const [priority, setPriority] = useState(initial.priority);
  const [dueAt, setDueAt] = useState(initial.dueAt);
  const [scheduledStart, setScheduledStart] = useState(initial.scheduledStart);
  const [scheduledEnd, setScheduledEnd] = useState(initial.scheduledEnd);

  // 🔥 IMPORTANT - Understand this
  // Re-hydrates local form state when modal opens so previous edits don't persist unintentionally.
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitle(initial.title);
    setNotes(initial.notes);
    setStatus(initial.status);
    setPriority(initial.priority);
    setDueAt(initial.dueAt);
    setScheduledStart(initial.scheduledStart);
    setScheduledEnd(initial.scheduledEnd);
  }, [open, initial]);

  // Saves task by switching between create and edit flows.
  function handleSave() {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      notes: notes.trim() || undefined,
      status,
      priority,
      dueAt: fromInputDateTime(dueAt),
      scheduledStart: fromInputDateTime(scheduledStart),
      scheduledEnd: fromInputDateTime(scheduledEnd),
    };

    // 🧪 TRY EDITING THIS
    // You can add custom defaults/transformations in `payload` before save.
    if (task) {
      updateTask(task.id, payload);
    } else {
      addTask(payload);
    }
    onClose();
  }

  // Deletes only existing tasks.
  function handleDelete() {
    if (!task) return;
    deleteTask(task.id);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={task ? "Edit Task" : "New Task"}>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Title
          </label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Notes
          </label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional details..."
          />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Status
            </label>
            <select
              className="h-10 w-full rounded-md border border-[var(--border)] bg-white px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              <option value="todo">Todo</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Priority
            </label>
            <select
              className="h-10 w-full rounded-md border border-[var(--border)] bg-white px-3 text-sm"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {priorities.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Due
            </label>
          <Input
            type="datetime-local"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
          />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Schedule start
            </label>
            <Input
              type="datetime-local"
              value={scheduledStart}
              onChange={(e) => setScheduledStart(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Schedule end
          </label>
          <Input
            type="datetime-local"
            value={scheduledEnd}
            onChange={(e) => setScheduledEnd(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          {task ? (
            <Button variant="ghost" onClick={handleDelete}>
              Delete
            </Button>
          ) : (
            <span className="text-xs text-[var(--muted)]">
              Stored locally on this device.
            </span>
          )}
          <Button onClick={handleSave}>{task ? "Save" : "Add Task"}</Button>
        </div>
      </div>
    </Modal>
  );
}

// File summary:
// - Responsible for full task create/edit/delete form interactions.
// - Deeply understand the create-vs-edit branching and datetime value conversion.
