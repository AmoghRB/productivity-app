import { TodoList } from "@/components/todos/TodoList";

// Todos route: renders list-style task management UI.
// 🔥 IMPORTANT - Understand this
// This page file is the `/todos` route entry.
// 🧪 TRY EDITING THIS
// Swap `TodoList` with another component to see route-level composition in action.
export default function TodosPage() {
  return <TodoList />;
}

// File summary:
// - Responsible for mapping `/todos` to the TodoList screen.
// - Deeply understand this file should stay thin and route-focused.
