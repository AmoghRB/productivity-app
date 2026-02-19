import { Dashboard } from "@/components/dashboard/Dashboard";

// Home route: renders the dashboard overview.
// 🔥 IMPORTANT - Understand this
// In Next.js App Router, this default export is what binds `/` to this UI.
// 🧪 TRY EDITING THIS
// Temporarily return a simple `<div>` to confirm route wiring behavior.
export default function Home() {
  return <Dashboard />;
}

// File summary:
// - Responsible for mapping `/` to the Dashboard component.
// - Deeply understand that App Router pages are route entry points.
