import { z } from "zod";

// Zod enums define allowed values for workflow fields.
export const taskStatusSchema = z.enum(["todo", "doing", "done"]);
export const prioritySchema = z.enum(["low", "medium", "high"]);

// Task schema validates persisted/imported task shape.
export const taskSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  notes: z.string().optional(),
  status: taskStatusSchema,
  priority: prioritySchema,
  dueAt: z.string().optional(),
  scheduledStart: z.string().optional(),
  scheduledEnd: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  order: z.number(),
});

// Calendar schema validates standalone calendar events.
export const calendarEventSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  start: z.string(),
  end: z.string().optional(),
  allDay: z.boolean(),
  taskId: z.string().optional(),
});

// 🔥 IMPORTANT - Understand this
// This root schema is used to validate imported JSON and persisted localStorage state.
export const appStateSchema = z.object({
  tasks: z.array(taskSchema),
  events: z.array(calendarEventSchema),
  ui: z.object({
    sidebarCollapsed: z.boolean(),
  }),
});

// TypeScript types are inferred from schemas so runtime and compile-time stay aligned.
// 🧪 TRY EDITING THIS
// Add a new optional field in `taskSchema`, then see TypeScript update all dependent code.
export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type Priority = z.infer<typeof prioritySchema>;
export type Task = z.infer<typeof taskSchema>;
export type CalendarEvent = z.infer<typeof calendarEventSchema>;
export type AppState = z.infer<typeof appStateSchema>;

// File summary:
// - Responsible for shared app data contracts and validation schemas.
// - Deeply understand schema-driven typing because it prevents bad persisted/imported data.
