"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TaskModal } from "@/components/tasks/TaskModal";

export function QuickAdd() {
  // Controls open/close state for the task creation modal.
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Fast entry point available from every page header */}
      <Button onClick={() => setOpen(true)}>New task</Button>
      {/* 🔥 IMPORTANT - Understand this: Modal visibility is fully controlled by local state. */}
      {/* 🧪 TRY EDITING THIS: open this modal from a keyboard shortcut handler in AppShell. */}
      <TaskModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

// File summary:
// - Responsible for global "New task" quick action.
// - Deeply understand controlled modal state and parent-driven open/close flow.
