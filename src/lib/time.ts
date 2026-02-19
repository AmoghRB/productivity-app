// Returns current timestamp in ISO format for storage consistency.
export function nowIso() {
  return new Date().toISOString();
}

// Formats a date string for compact UI labels like "Feb 19".
export function formatShortDate(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

// Formats date+time for dashboard and schedule previews.
export function formatDateTime(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Converts stored ISO into <input type="datetime-local"> format.
// 🔥 IMPORTANT - Understand this
// The timezone offset adjustment avoids showing shifted times in the form field.
// 🧪 TRY EDITING THIS
// Experiment by removing offset math to see how browser-local timezone affects values.
export function toInputDateTime(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60000;
  const local = new Date(date.getTime() - offset);
  return local.toISOString().slice(0, 16);
}

// Converts datetime-local input back into ISO for persistence.
export function fromInputDateTime(value: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return date.toISOString();
}

// File summary:
// - Responsible for all date/time formatting and input conversion helpers.
// - Deeply understand local-time input conversion because scheduling depends on it.
