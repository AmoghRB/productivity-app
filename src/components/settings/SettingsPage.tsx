"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAppStore } from "@/store/useAppStore";
import { appStateSchema } from "@/lib/model";

export function SettingsPage() {
  // Ref kept for file input if you want to trigger it programmatically later.
  const fileRef = useRef<HTMLInputElement>(null);

  // Reads current full state + import/reset actions.
  const exportState = useAppStore((state) => state);
  const importState = useAppStore((state) => state.importState);
  const resetState = useAppStore((state) => state.resetState);
  const [message, setMessage] = useState<string | null>(null);

  // Exports validated app data as a downloadable JSON backup.
  function handleExport() {
    const payload = appStateSchema.parse({
      tasks: exportState.tasks,
      events: exportState.events,
      ui: exportState.ui,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pulse-desk-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  // Reads and validates imported JSON before writing to store.
  // 🔥 IMPORTANT - Understand this
  // Import validation protects the app from malformed or incompatible files.
  function handleImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        const result = appStateSchema.safeParse(parsed);
        if (!result.success) {
          setMessage("Import failed: invalid schema.");
          return;
        }
        importState(result.data);
        setMessage("Import successful.");
      } catch {
        setMessage("Import failed: invalid JSON.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h2 className="font-display text-lg">Backup</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Export your tasks and calendar data to a JSON file.
        </p>
        <Button className="mt-4" onClick={handleExport}>
          Export data
        </Button>
      </Card>

      <Card>
        <h2 className="font-display text-lg">Restore</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Import a JSON backup to restore your workspace.
        </p>
        <div className="mt-4 flex items-center gap-2">
          {/* 🧪 TRY EDITING THIS: widen accepted file types if you support additional backup formats. */}
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImport(file);
            }}
            className="text-sm"
          />
        </div>
        {message && <p className="mt-2 text-xs text-[var(--muted)]">{message}</p>}
      </Card>

      <Card className="md:col-span-2">
        <h2 className="font-display text-lg">Reset</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Clear everything stored locally on this device.
        </p>
        <Button className="mt-4" variant="outline" onClick={resetState}>
          Reset workspace
        </Button>
      </Card>
    </div>
  );
}

// File summary:
// - Responsible for backup export, backup import, and full local reset actions.
// - Deeply understand schema validation during import to keep persisted state safe.
