import { KanbanBoard } from "@/components/kanban/KanbanBoard";

// Kanban route: renders drag-and-drop board view.
// 🔥 IMPORTANT - Understand this
// App Router discovers this file automatically for `/kanban`.
// 🧪 TRY EDITING THIS
// Render additional route-level help text above `<KanbanBoard />`.
export default function KanbanPage() {
  return <KanbanBoard />;
}

// File summary:
// - Responsible for mapping `/kanban` to the KanbanBoard screen.
// - Deeply understand route files compose feature components, not heavy logic.
