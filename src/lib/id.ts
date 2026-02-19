// Creates unique IDs for tasks/events.
// Uses crypto UUID when available, with a fallback for older environments.
export function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    // 🔥 IMPORTANT - Understand this
    // Native UUIDs are preferred because collision risk is extremely low.
    return crypto.randomUUID();
  }
  // 🧪 TRY EDITING THIS
  // You can swap this fallback strategy if you need deterministic IDs in tests.
  return `id_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

// File summary:
// - Responsible for unique identifier generation.
// - Deeply understand why stable unique IDs are required for React keys and state updates.
