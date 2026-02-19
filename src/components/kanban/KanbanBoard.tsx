"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import type { Task, TaskStatus } from "@/lib/model";
import { useAppStore } from "@/store/useAppStore";
import { TaskModal } from "@/components/tasks/TaskModal";
import { formatShortDate } from "@/lib/time";

// Static column definitions shared by rendering and grouping logic.
const columns: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "Todo" },
  { status: "doing", label: "Doing" },
  { status: "done", label: "Done" },
];

// Moves one task ID to a target index in an ordered ID list.
function insertAt(ids: string[], id: string, index: number) {
  const next = ids.filter((item) => item !== id);
  next.splice(index, 0, id);
  return next;
}

function KanbanColumn({
  status,
  label,
  tasks,
  onAdd,
  onEdit,
}: {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onAdd: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
}) {
  // Registers this column as a drop target in dnd-kit.
  const { setNodeRef } = useDroppable({
    id: status,
    data: { status },
  });

  return (
    <div className="flex min-h-[420px] flex-col rounded-2xl border border-[var(--border)] bg-white/70 p-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">{label}</div>
          <div className="text-xs text-[var(--muted)]">{tasks.length} tasks</div>
        </div>
        <button
          onClick={() => onAdd(status)}
          className="rounded-full border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted)] hover:bg-black/5"
        >
          Add
        </button>
      </div>
      <div ref={setNodeRef} className="mt-3 flex flex-1 flex-col gap-2">
        {/* SortableContext wires the task IDs to drag ordering inside this column. */}
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} onEdit={onEdit} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-3 text-xs text-[var(--muted)]">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}

function SortableTaskCard({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) {
  // Makes this task draggable/sortable.
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task.id,
    data: { status: task.status },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="rounded-xl border border-[var(--border)] bg-white p-3 text-sm shadow-sm"
      {...attributes}
      {...listeners}
    >
      <button onClick={() => onEdit(task)} className="w-full text-left">
        <div className="font-medium">{task.title}</div>
        <div className="mt-2 flex items-center justify-between text-xs text-[var(--muted)]">
          <span>{task.priority}</span>
          {task.dueAt && <span>{formatShortDate(task.dueAt)}</span>}
        </div>
      </button>
    </div>
  );
}

export function KanbanBoard() {
  // Pulls task data + reordering actions from global store.
  const tasks = useAppStore((state) => state.tasks);
  const reorderWithinStatus = useAppStore((state) => state.reorderWithinStatus);
  const moveBetweenStatus = useAppStore((state) => state.moveBetweenStatus);
  const [modalStatus, setModalStatus] = useState<TaskStatus | undefined>();
  const [selectedTask, setSelectedTask] = useState<Task | undefined>();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // 🔥 IMPORTANT - Understand this
  // UI columns are computed from canonical store data each render.
  const tasksByStatus = useMemo(() => {
    return columns.reduce(
      (acc, column) => {
        acc[column.status] = tasks
          .filter((task) => task.status === column.status)
          .sort((a, b) => a.order - b.order);
        return acc;
      },
      {} as Record<TaskStatus, Task[]>
    );
  }, [tasks]);

  // Tracks currently dragged card so DragOverlay can display it.
  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((item) => item.id === event.active.id);
    if (task) setActiveTask(task);
  }

  // 🔥 IMPORTANT - Understand this
  // This decides whether a drag action is a reorder within one column or a cross-column move.
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) {
      setActiveTask(null);
      return;
    }
    const activeId = String(active.id);
    const overId = String(over.id);
    const fromStatus = active.data.current?.status as TaskStatus;
    const toStatus = (over.data.current?.status as TaskStatus) ?? fromStatus;

    if (!fromStatus || !toStatus) {
      setActiveTask(null);
      return;
    }

    // Same column: reorder IDs and persist new ordering.
    if (fromStatus === toStatus) {
      const ordered = tasksByStatus[fromStatus].map((task) => task.id);
      const oldIndex = ordered.indexOf(activeId);
      const newIndex =
        overId === fromStatus ? ordered.length - 1 : ordered.indexOf(overId);
      if (oldIndex !== newIndex && newIndex !== -1) {
        const next = insertAt(ordered, activeId, newIndex);
        reorderWithinStatus(fromStatus, next);
      }
    } else {
      // Different columns: remove from source IDs, insert into target IDs, then persist both.
      const fromIds = tasksByStatus[fromStatus].map((task) => task.id);
      const toIds = tasksByStatus[toStatus].map((task) => task.id);
      const insertIndex =
        overId === toStatus ? toIds.length : Math.max(toIds.indexOf(overId), 0);
      const nextTo = insertAt(toIds, activeId, insertIndex);
      const nextFrom = fromIds.filter((id) => id !== activeId);
      moveBetweenStatus(activeId, fromStatus, toStatus, nextFrom, nextTo);
    }
    setActiveTask(null);
  }

  return (
    <div className="space-y-4">
      <DndContext
        collisionDetection={closestCenter}
        // 🧪 TRY EDITING THIS
        // Test another collision strategy like `pointerWithin` to feel different drop behavior.
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid gap-4 md:grid-cols-3">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              label={column.label}
              tasks={tasksByStatus[column.status] || []}
              onAdd={(status) => setModalStatus(status)}
              onEdit={(task) => setSelectedTask(task)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="rounded-xl border border-[var(--border)] bg-white p-3 text-sm shadow-soft">
              <div className="font-medium">{activeTask.title}</div>
              <div className="mt-1 text-xs text-[var(--muted)]">
                {activeTask.priority}
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskModal
        open={!!modalStatus}
        onClose={() => setModalStatus(undefined)}
        defaultStatus={modalStatus}
      />
      <TaskModal
        open={!!selectedTask}
        onClose={() => setSelectedTask(undefined)}
        task={selectedTask}
      />
    </div>
  );
}

// File summary:
// - Responsible for kanban rendering and drag/drop ordering across status columns.
// - Deeply understand `handleDragEnd` because it is the core state transition for board movement.
