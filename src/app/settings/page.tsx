import { SettingsPage } from "@/components/settings/SettingsPage";

// Settings route: renders backup/restore/reset tools.
// 🔥 IMPORTANT - Understand this
// This page is the route-level wrapper for `/settings`.
// 🧪 TRY EDITING THIS
// Add a small route-specific heading above `<SettingsPage />`.
export default function Settings() {
  return <SettingsPage />;
}

// File summary:
// - Responsible for mapping `/settings` to SettingsPage.
// - Deeply understand routes are intentionally simple composition points.
