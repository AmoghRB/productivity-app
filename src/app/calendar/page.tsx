import { CalendarView } from "@/components/calendar/CalendarView";

// Calendar route: renders the full calendar experience.
// 🔥 IMPORTANT - Understand this
// This file is the route boundary for `/calendar`.
// 🧪 TRY EDITING THIS
// Wrap `<CalendarView />` with a card/container to practice route-level layout tweaks.
export default function CalendarPage() {
  return <CalendarView />;
}

// File summary:
// - Responsible for mapping `/calendar` to CalendarView.
// - Deeply understand route files are wiring layers between URL and feature UI.
