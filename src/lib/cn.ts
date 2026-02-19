import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for building className strings safely.
// 🔥 IMPORTANT - Understand this
// `clsx` handles conditionals, then `twMerge` resolves Tailwind class conflicts.
// 🧪 TRY EDITING THIS
// Try passing duplicate classes (like "p-2 p-4") and inspect the final output.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// File summary:
// - Responsible for className composition in UI components.
// - Deeply understand conflict resolution so styling stays predictable.
