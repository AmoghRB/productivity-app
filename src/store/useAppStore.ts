import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppState, CalendarEvent, Priority, Task, TaskStatus } from "@/lib/model";
import { appStateSchema } from "@/lib/model";
import { createId } from "@/lib/id";
import { nowIso } from "@/lib/time";

// Input type used when creating a new task from forms/modals.
// This keeps creation flexible, while the store still writes a full Task object.
type TaskInput = {
  title: string;
  status?: TaskStatus;
  priority?: Priority;
  notes?: string;
  dueAt?: string;
  scheduledStart?: string;
  scheduledEnd?: string;
};

type State = AppState & {
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  reorderWithinStatus: (status: TaskStatus, orderedIds: string[]) => void;
  moveBetweenStatus: (
    id: string,
    from: TaskStatus,
    to: TaskStatus,
    orderedFrom: string[],
    orderedTo: string[]
  ) => void;
  addEvent: (input: Omit<CalendarEvent, "id">) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  toggleSidebar: () => void;
  importState: (state: AppState) => void;
  resetState: () => void;
};

// A stable key so localStorage always reads/writes from the same bucket.
const STORAGE_KEY = "productivity-app:state";

// Default app data used on first load and when the user resets the workspace.
const defaultState: AppState = {
  tasks: [],
  events: [],
  ui: {
    sidebarCollapsed: false,
  },
};

// Finds the highest order value inside one status column and appends after it.
// 🔥 IMPORTANT - Understand this
// Kanban/todo ordering depends on this number, not array position.
function getNextOrder(tasks: Task[], status: TaskStatus) {
  const max = tasks
    .filter((task) => task.status === status)
    .reduce((acc, task) => Math.max(acc, task.order), 0);
  return max + 1;
}

// Rewrites order values for only one status column based on drag/drop ID order.
// 🔥 IMPORTANT - Understand this
// This is what keeps DnD and rendered order consistent after reordering.
function withOrder(tasks: Task[], status: TaskStatus, orderedIds: string[]) {
  return tasks.map((task) => {
    if (task.status !== status) return task;
    const index = orderedIds.indexOf(task.id);
    if (index === -1) return task;
    return { ...task, order: index + 1 };
  });
}

// Validates imported/persisted state before merging it into the app.
function parsePersisted(state: unknown) {
  const parsed = appStateSchema.safeParse(state);
  return parsed.success ? parsed.data : null;
}

// Custom storage wrapper allows safe no-op behavior during server rendering.
// 🔥 IMPORTANT - Understand this
// Next.js can render on the server where `window` does not exist.
const storage = createJSONStorage<AppState>(() => ({
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(name);
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(name, value);
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(name);
  },
}));

// Main Zustand store with persistence.
// It combines data + actions so UI components can read and update state from one place.
export const useAppStore = create<State>()(
  persist(
    (set) => ({
      ...defaultState,
      // Adds a new task with generated IDs/timestamps and computed order.
      addTask: (input) =>
        set((state) => {
          const now = nowIso();
          const status = input.status ?? "todo";
          const newTask: Task = {
            id: createId(),
            title: input.title.trim(),
            status,
            priority: input.priority ?? "medium",
            notes: input.notes?.trim() || undefined,
            dueAt: input.dueAt,
            scheduledStart: input.scheduledStart,
            scheduledEnd: input.scheduledEnd,
            createdAt: now,
            updatedAt: now,
            order: getNextOrder(state.tasks, status),
          };
          return { tasks: [...state.tasks, newTask] };
        }),
      // 🧪 TRY EDITING THIS
      // Add custom normalization here (for example uppercase titles or extra validation).
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updates, updatedAt: nowIso() }
              : task
          ),
        })),
      // Removes one task by ID.
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
      // Moves a task to another status and gives it the next position in that column.
      setTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  status,
                  updatedAt: nowIso(),
                  order: getNextOrder(state.tasks, status),
                }
              : task
          ),
        })),
      // Reorders inside one column after drag/drop.
      reorderWithinStatus: (status, orderedIds) =>
        set((state) => ({
          tasks: withOrder(state.tasks, status, orderedIds),
        })),
      // Handles cross-column drag/drop while preserving explicit order in both columns.
      // 🔥 IMPORTANT - Understand this
      moveBetweenStatus: (id, from, to, orderedFrom, orderedTo) =>
        set((state) => {
          let next = state.tasks.map((task) =>
            task.id === id
              ? { ...task, status: to, updatedAt: nowIso() }
              : task
          );
          next = withOrder(next, from, orderedFrom);
          next = withOrder(next, to, orderedTo);
          return { tasks: next };
        }),
      // Adds a standalone calendar event.
      addEvent: (input) =>
        set((state) => ({
          events: [
            ...state.events,
            {
              ...input,
              id: createId(),
            },
          ],
        })),
      // Updates one event in-place.
      updateEvent: (id, updates) =>
        set((state) => ({
          events: state.events.map((event) =>
            event.id === id ? { ...event, ...updates } : event
          ),
        })),
      // Deletes one event.
      deleteEvent: (id) =>
        set((state) => ({
          events: state.events.filter((event) => event.id !== id),
        })),
      // Toggles sidebar collapsed state for layout.
      toggleSidebar: () =>
        set((state) => ({
          ui: {
            ...state.ui,
            sidebarCollapsed: !state.ui.sidebarCollapsed,
          },
        })),
      // Imports a fully validated state object from backup.
      importState: (state) =>
        set(() => ({
          ...state,
        })),
      // Restores app to an empty clean state.
      resetState: () => set(() => ({ ...defaultState })),
    }),
    {
      name: STORAGE_KEY,
      storage,
      version: 1,
      // Merge hook protects app startup from corrupted localStorage values.
      // 🔥 IMPORTANT - Understand this
      merge: (persistedState, currentState) => {
        const parsed = parsePersisted(persistedState);
        if (!parsed) return currentState as State;
        return { ...currentState, ...parsed };
      },
    }
  )
);

// File summary:
// - Responsible for global app state, mutations, and local persistence.
// - Deeply understand task ordering + persistence merge, because both drive app correctness.
